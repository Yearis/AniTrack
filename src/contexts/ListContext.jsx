/* eslint-disable react-refresh/only-export-components */
import { createContext, useEffect, useReducer } from "react";
import {
    addDoc,
    collection,
    deleteField,
    doc,
    getDocs,
    orderBy,
    query,
    serverTimestamp,
    setDoc,
    updateDoc,
    deleteDoc,
    getDoc,
} from "firebase/firestore";
import { db } from "../services/firebase";
import { useAuth } from "../hooks/useAuth";

const ListContext = createContext();

const initialState = {
    lists: [],
    reviews: [],
    isLoading: false,
    error: "",
};

function reducer(state, action) {
    switch (action.type) {
        case "loading":
            return { ...state, isLoading: true, error: "" };

        case "dataLoaded":
            return {
                ...state,
                isLoading: false,
                lists: action.payload.lists,
                reviews: action.payload.reviews || [],
                error: "",
            };

        case "listCreated":
            return {
                ...state,
                lists: [...state.lists, action.payload],
            };

        case "listUpdated":
            return {
                ...state,
                lists: state.lists.map((list) =>
                    list.id === action.payload.listId
                        ? { ...list, name: action.payload.name }
                        : list,
                ),
            };

        case "listDeleted":
            return {
                ...state,
                lists: state.lists.filter((list) => list.id !== action.payload),
            };

        case "animeAdded":
            return {
                ...state,
                lists: state.lists.map((list) =>
                    list.id === action.payload.listId
                        ? {
                              ...list,
                              animes: {
                                  ...(list.animes || {}),
                                  [String(action.payload.entry.anime_id)]:
                                      action.payload.entry,
                              },
                          }
                        : list,
                ),
            };

        case "animeDeleted":
            return {
                ...state,
                lists: state.lists.map((list) => {
                    if (list.id !== action.payload.listId) return list;
                    const updatedAnimes = { ...(list.animes || {}) };
                    delete updatedAnimes[String(action.payload.animeId)];
                    return { ...list, animes: updatedAnimes };
                }),
            };

        case "reviewUpdated": {
            const exists = state.reviews.some(
                (r) => String(r.anime_id) === String(action.payload.anime_id),
            );
            return {
                ...state,
                reviews: exists
                    ? state.reviews.map((r) =>
                          String(r.anime_id) === String(action.payload.anime_id)
                              ? action.payload
                              : r,
                      )
                    : [...state.reviews, action.payload],
            };
        }

        case "rejected":
            return { ...state, isLoading: false, error: action.payload };

        case "reset":
            return { ...initialState };

        default:
            throw new Error(`Unknown action type: ${action.type}`);
    }
}

function ListProvider({ children }) {
    const { user } = useAuth();
    const [state, dispatch] = useReducer(reducer, initialState);

    const { lists, reviews, isLoading, error } = state;

    // Fetch user lists & saved entries on mount / user change
    useEffect(() => {
        if (!user) {
            dispatch({ type: "reset" });
            return;
        }

        async function fetchUserData() {
            dispatch({ type: "loading" });

            try {
                const listsQuery = query(
                    collection(db, "users", user.uid, "lists"),
                    orderBy("created_at", "asc"),
                );

                const [listsSnap, reviewsSnap] = await Promise.all([
                    getDocs(listsQuery),
                    getDocs(collection(db, "users", user.uid, "reviews")),
                ]);

                dispatch({
                    type: "dataLoaded",
                    payload: {
                        lists: listsSnap.docs.map((d) => ({
                            id: d.id,
                            animes: {},
                            ...d.data(),
                        })),

                        reviews: reviewsSnap.docs.map((d) => ({
                            id: d.id,
                            ...d.data(),
                        })),
                    },
                });
            } catch (err) {
                dispatch({ type: "rejected", payload: err.message });
            }
        }

        fetchUserData();
    }, [user]);

    // Create a new list
    async function createList(name) {
        if (!user) return;

        const trimmedName = name?.trim();

        if (!trimmedName) {
            throw new Error("List name cannot be empty.");
        }

        const exists = lists.some(
            (l) => l.name.toLowerCase() === trimmedName.toLowerCase(),
        );

        if (exists) {
            throw new Error(`A list named "${trimmedName}" already exists!`);
        }

        try {
            const docRef = await addDoc(
                collection(db, "users", user.uid, "lists"),
                {
                    name: trimmedName,
                    created_at: serverTimestamp(),
                    animes: {},
                },
            );

            const data = { id: docRef.id, name: trimmedName, animes: {} };

            dispatch({ type: "listCreated", payload: data });

            return data;
        } catch (err) {
            dispatch({ type: "rejected", payload: err.message });

            throw err;
        }
    }

    // Delete a list
    async function deleteList(listId) {
        if (!user) return;

        try {
            await deleteDoc(doc(db, "users", user.uid, "lists", listId));

            dispatch({ type: "listDeleted", payload: listId });
        } catch (err) {
            dispatch({ type: "rejected", payload: err.message });

            throw err;
        }
    }

    // Update a list
    async function updateList(listId, name) {
        if (!user) return;

        const trimmedName = name?.trim();

        if (!trimmedName) {
            throw new Error("List name cannot be empty.");
        }

        const exists = lists.some(
            (l) =>
                l.id !== listId &&
                l.name.toLowerCase() === trimmedName.toLowerCase(),
        );

        if (exists) {
            throw new Error(`A list named "${trimmedName}" already exists!`);
        }

        try {
            await updateDoc(doc(db, "users", user.uid, "lists", listId), {
                name: trimmedName,
            });

            dispatch({
                type: "listUpdated",
                payload: { listId, name: trimmedName },
            });
        } catch (err) {
            dispatch({ type: "rejected", payload: err.message });

            throw err;
        }
    }

    // Share a snapshot of a list (returns the shareable URL)
    async function shareList(listId) {
        if (!user) return;

        const list = lists.find((l) => l.id === listId);

        if (!list) throw new Error("List not found.");

        try {
            await setDoc(doc(db, "sharedLists", listId), {
                name: list.name,
                animes: list.animes || {},
                owner_id: user.uid,
                owner_name:
                    user.displayName || user.email?.split("@")[0] || "Someone",
                created_at: serverTimestamp(),
            });

            return `${window.location.origin}/share/${listId}`;
        } catch (err) {
            dispatch({ type: "rejected", payload: err.message });

            throw err;
        }
    }

    // Import a shared list into the current user's lists
    async function importSharedList(shareId) {
        if (!user) throw new Error("Please log in to save this list.");

        try {
            const snap = await getDoc(doc(db, "sharedLists", shareId));

            if (!snap.exists()) throw new Error("Shared list not found.");

            const shared = snap.data();

            // Avoid name collision with the user's existing lists
            let newName = shared.name;

            const exists = lists.some(
                (l) => l.name.toLowerCase() === newName.toLowerCase(),
            );

            if (exists) newName = `${shared.name} (Shared)`;

            const animes = shared.animes || {};

            const docRef = await addDoc(
                collection(db, "users", user.uid, "lists"),
                {
                    name: newName,
                    created_at: serverTimestamp(),
                    animes,
                },
            );

            const data = { id: docRef.id, name: newName, animes };

            dispatch({ type: "listCreated", payload: data });

            return data;
        } catch (err) {
            dispatch({ type: "rejected", payload: err.message });
            throw err;
        }
    }

    // Add an anime to a list
    async function addToList(listId, anime) {
        if (!user) return;

        try {
            const entry = {
                anime_id: anime.id,
                anime_title:
                    anime.title?.english ||
                    anime.title?.romaji ||
                    anime.title ||
                    "",
                anime_image:
                    anime.coverImage?.medium ||
                    anime.coverImage?.large ||
                    anime.image ||
                    "",
            };

            await updateDoc(doc(db, "users", user.uid, "lists", listId), {
                // key-value
                [`animes.${String(anime.id)}`]: entry,
            });

            dispatch({ type: "animeAdded", payload: { listId, entry } });

            return entry;
        } catch (err) {
            dispatch({ type: "rejected", payload: err.message });

            throw err;
        }
    }

    // Delete an anime from a list
    async function deleteFromList(listId, animeId) {
        if (!user) return;

        try {
            await updateDoc(doc(db, "users", user.uid, "lists", listId), {
                [`animes.${String(animeId)}`]: deleteField(),
            });

            dispatch({
                type: "animeDeleted",
                payload: { listId, animeId },
            });
        } catch (err) {
            dispatch({ type: "rejected", payload: err.message });
            throw err;
        }
    }

    // Convenient toggle for checkboxes
    async function toggleAnimeInList(listId, anime, isCurrentlyInList) {
        if (isCurrentlyInList) {
            await deleteFromList(listId, anime.id);
        } else {
            await addToList(listId, anime);
        }
    }

    // Rate an anime in Supabase reviews table
    async function rateAnime(animeId, rating) {
        if (!user) return;

        try {
            const review = {
                user_id: user.uid,
                anime_id: animeId,
                rating,
            };

            await setDoc(
                doc(db, "users", user.uid, "reviews", String(animeId)),
                review,
            );

            dispatch({ type: "reviewUpdated", payload: review });

            return review;
        } catch (err) {
            dispatch({ type: "rejected", payload: err.message });
            throw err;
        }
    }

    return (
        <ListContext.Provider
            value={{
                lists,
                reviews,
                isLoading,
                error,
                createList,
                updateList,
                deleteList,
                addToList,
                deleteFromList,
                toggleAnimeInList,
                rateAnime,
                shareList,
                importSharedList,
            }}
        >
            {children}
        </ListContext.Provider>
    );
}

export { ListContext, ListProvider };
