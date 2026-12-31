import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import {
    PanelLeft,
    ChevronRight,
    Heart,
    Bookmark,
    LogOut,
    LogIn,
    Plus,
    MoreVertical,
    Pencil,
    Share2,
    Trash2,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { useLists } from "../../hooks/useLists";
import List from "../ui/List";
import ListItem from "../playlist/ListItem";
import Button from "../ui/Button";
import CreateNewListDialog from "../playlist/CreateNewListDialog";
import {
    DeleteListDialog,
    EditListDialog,
    ShareListDialog,
} from "../playlist/PlaylistActionDialogs";
import styles from "./SideBar.module.css";

export default function SideBar() {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [expandedLists, setExpandedLists] = useState({});
    const [isUserDialogOpen, setIsUserDialogOpen] = useState(false);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [menuState, setMenuState] = useState(null); // { list, top, left }
    const [activeDialog, setActiveDialog] = useState(null); // { type, list }

    const { user, logout } = useAuth();
    const { lists } = useLists();
    const navigate = useNavigate();

    const userName = user?.displayName || user?.email?.split("@")[0] || "User";
    const userEmail = user?.email || "";
    const userInitial = (userName?.[0] || "U").toUpperCase();

    useEffect(() => {
        if (!menuState) return;
        function handleKeyDown(e) {
            if (e.key === "Escape") setMenuState(null);
        }
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [menuState]);

    function handleOpenMenu(e, list) {
        e.stopPropagation();
        if (menuState?.list.id === list.id) {
            setMenuState(null);
            return;
        }
        const rect = e.currentTarget.getBoundingClientRect();
        const menuWidth = 176;
        const left = Math.min(
            rect.right - menuWidth,
            window.innerWidth - menuWidth - 8,
        );
        setMenuState({
            list,
            top: rect.bottom + 4,
            left: Math.max(8, left),
        });
    }

    function openDialog(type, list) {
        setMenuState(null);
        setActiveDialog({ type, list });
    }

    function toggleList(listId) {
        setExpandedLists((prev) => ({
            ...prev,
            [listId]: !(prev[listId] ?? false),
        }));
    }

    async function handleLogout() {
        setIsUserDialogOpen(false);
        try {
            await logout();
            navigate("/login");
        } catch (err) {
            console.error("Logout failed:", err.message);
        }
    }

    if (isCollapsed) {
        return (
            <aside className={`${styles.sidebar} ${styles.collapsed}`}>
                <Button
                    className={styles.toggleBtn}
                    onClick={() => setIsCollapsed(false)}
                    title="Expand sidebar"
                >
                    <PanelLeft size={20} strokeWidth={1.8} />
                </Button>

                {/* Collapsed List Icons */}
                <div className={styles.collapsedIcons}>
                    {lists.map((list) => {
                        const isWatchlist =
                            list.name.toLowerCase() === "watchlist" ||
                            list.name.toLowerCase() === "favourites";
                        return (
                            <button
                                key={list.id}
                                className={styles.collapsedIconBtn}
                                title={list.name}
                                onClick={() => setIsCollapsed(false)}
                            >
                                {isWatchlist ? (
                                    <Heart
                                        size={18}
                                        color="#ef4444"
                                        fill="#ef4444"
                                    />
                                ) : (
                                    <Bookmark size={18} color="#818cf8" />
                                )}
                            </button>
                        );
                    })}
                </div>

                {/* User Avatar Circle or Sign In at Bottom */}
                <div className={styles.collapsedFooter}>
                    {user ? (
                        <button
                            type="button"
                            className={styles.avatarCircle}
                            onClick={() => setIsUserDialogOpen(true)}
                            title={`${userName} (${userEmail})`}
                        >
                            {userInitial}
                        </button>
                    ) : (
                        <button
                            type="button"
                            className={styles.collapsedSignInBtn}
                            onClick={() => navigate("/login")}
                            title="Sign In / Sign Up"
                        >
                            <LogIn size={18} />
                        </button>
                    )}
                </div>

                {/* User Dialog */}
                {user && isUserDialogOpen && (
                    <div
                        className={styles.dialogBackdrop}
                        onClick={() => setIsUserDialogOpen(false)}
                    >
                        <div
                            className={styles.dialogCard}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className={styles.dialogHeader}>
                                <div
                                    className={`${styles.avatarCircle} ${styles.large}`}
                                >
                                    {userInitial}
                                </div>
                                <div className={styles.dialogDetails}>
                                    <strong className={styles.dialogName}>
                                        {userName}
                                    </strong>
                                    <small className={styles.dialogEmail}>
                                        {userEmail}
                                    </small>
                                </div>
                            </div>
                            <div className={styles.dialogDivider} />
                            <button
                                type="button"
                                className={styles.dialogLogoutBtn}
                                onClick={handleLogout}
                            >
                                <LogOut size={16} />
                                <span>Log Out</span>
                            </button>
                        </div>
                    </div>
                )}
            </aside>
        );
    }

    return (
        <aside className={styles.sidebar}>
            <div className={styles.header}>
                <h3 className={styles.title}>Playlists</h3>
                <div className={styles.headerActions}>
                    {user && (
                        <Button
                            className={styles.toggleBtn}
                            onClick={() => setIsCreateOpen(true)}
                            title="Create new playlist"
                            aria-label="Create new playlist"
                        >
                            <Plus size={18} strokeWidth={2} />
                        </Button>
                    )}
                    <Button
                        className={styles.toggleBtn}
                        onClick={() => {
                            setMenuState(null);
                            setIsCollapsed(true);
                        }}
                        title="Collapse sidebar"
                    >
                        <PanelLeft size={20} strokeWidth={1.8} />
                    </Button>
                </div>
            </div>

            {/* Lists Accordion */}
            <div className={styles.listsScroll}>
                {lists.length === 0 ? (
                    <p className={styles.empty}>No playlists yet.</p>
                ) : (
                    lists.map((list) => {
                        const isExpanded = expandedLists[list.id] ?? false;

                        const isWatchlist =
                            list.name.toLowerCase() === "watchlist" ||
                            list.name.toLowerCase() === "favourites";

                        const animesInList = Object.values(
                            list.animes || {},
                        ).map((s) => ({
                            id: s.anime_id,
                            image: s.anime_image,
                            title: s.anime_title,
                            listId: list.id,
                        }));

                        return (
                            <div key={list.id} className={styles.listGroup}>
                                <div className={styles.listHeaderRow}>
                                    <button
                                        type="button"
                                        className={styles.listHeaderBtn}
                                        onClick={() => toggleList(list.id)}
                                    >
                                        <ChevronRight
                                            size={15}
                                            className={`${styles.chevron} ${
                                                isExpanded
                                                    ? styles.expanded
                                                    : ""
                                            }`}
                                        />
                                        {isWatchlist ? (
                                            <Heart
                                                size={15}
                                                color="#ef4444"
                                                fill="#ef4444"
                                            />
                                        ) : (
                                            <Bookmark
                                                size={15}
                                                color="#818cf8"
                                            />
                                        )}
                                        <span className={styles.listName}>
                                            {list.name}
                                        </span>
                                        <span className={styles.listCount}>
                                            {animesInList.length}
                                        </span>
                                    </button>

                                    <button
                                        type="button"
                                        className={styles.moreBtn}
                                        onClick={(e) => handleOpenMenu(e, list)}
                                        aria-label={`Options for ${list.name}`}
                                        title="Playlist options"
                                    >
                                        <MoreVertical size={15} />
                                    </button>
                                </div>

                                {isExpanded && (
                                    <div className={styles.itemsWrapper}>
                                        <List
                                            items={animesInList}
                                            ItemComponent={ListItem}
                                            listId={list.id}
                                        />
                                    </div>
                                )}
                            </div>
                        );
                    })
                )}
            </div>

            {/* User Footer Profile or Sign In */}
            <div className={styles.footer}>
                {user ? (
                    <button
                        type="button"
                        className={styles.userProfileBtn}
                        onClick={() => setIsUserDialogOpen(true)}
                    >
                        <div className={styles.avatarCircle}>{userInitial}</div>
                        <div className={styles.userText}>
                            <span className={styles.userName}>{userName}</span>
                            <span className={styles.userEmail}>
                                {userEmail}
                            </span>
                        </div>
                    </button>
                ) : (
                    <button
                        type="button"
                        className={styles.signInBtn}
                        onClick={() => navigate("/login")}
                    >
                        <LogIn size={16} />
                        <span>Sign In / Sign Up</span>
                    </button>
                )}
            </div>

            {/* User Dialog */}
            {user && isUserDialogOpen && (
                <div
                    className={styles.dialogBackdrop}
                    onClick={() => setIsUserDialogOpen(false)}
                >
                    <div
                        className={styles.dialogCard}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className={styles.dialogHeader}>
                            <div
                                className={`${styles.avatarCircle} ${styles.large}`}
                            >
                                {userInitial}
                            </div>
                            <div className={styles.dialogDetails}>
                                <strong className={styles.dialogName}>
                                    {userName}
                                </strong>
                                <small className={styles.dialogEmail}>
                                    {userEmail}
                                </small>
                            </div>
                        </div>
                        <div className={styles.dialogDivider} />
                        <button
                            type="button"
                            className={styles.dialogLogoutBtn}
                            onClick={handleLogout}
                        >
                            <LogOut size={16} />
                            <span>Log Out</span>
                        </button>
                    </div>
                </div>
            )}

            {/* Playlist Context Menu (YouTube-style) */}
            {menuState && (
                <div
                    className={styles.menuBackdrop}
                    onClick={() => setMenuState(null)}
                >
                    <div
                        className={styles.menuCard}
                        style={{ top: menuState.top, left: menuState.left }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            type="button"
                            className={styles.menuItem}
                            onClick={() => openDialog("edit", menuState.list)}
                        >
                            <Pencil size={15} />
                            <span>Edit name</span>
                        </button>
                        <button
                            type="button"
                            className={styles.menuItem}
                            onClick={() => openDialog("share", menuState.list)}
                        >
                            <Share2 size={15} />
                            <span>Share</span>
                        </button>
                        <div className={styles.menuDivider} />
                        <button
                            type="button"
                            className={`${styles.menuItem} ${styles.menuItemDanger}`}
                            onClick={() => openDialog("delete", menuState.list)}
                        >
                            <Trash2 size={15} />
                            <span>Delete</span>
                        </button>
                    </div>
                </div>
            )}

            {/* Create New Playlist Modal */}
            {isCreateOpen && (
                <div
                    className={styles.modalBackdrop}
                    onClick={() => setIsCreateOpen(false)}
                >
                    <div
                        className={styles.modalCard}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <CreateNewListDialog
                            onClose={() => setIsCreateOpen(false)}
                            setIsCreatingNew={setIsCreateOpen}
                        />
                    </div>
                </div>
            )}

            {/* Edit / Share / Delete Playlist Dialogs */}
            {activeDialog?.type === "edit" && (
                <EditListDialog
                    list={activeDialog.list}
                    onClose={() => setActiveDialog(null)}
                />
            )}
            {activeDialog?.type === "share" && (
                <ShareListDialog
                    list={activeDialog.list}
                    onClose={() => setActiveDialog(null)}
                />
            )}
            {activeDialog?.type === "delete" && (
                <DeleteListDialog
                    list={activeDialog.list}
                    onClose={() => setActiveDialog(null)}
                    onSwitchToShare={() =>
                        setActiveDialog({
                            type: "share",
                            list: activeDialog.list,
                        })
                    }
                />
            )}
        </aside>
    );
}
