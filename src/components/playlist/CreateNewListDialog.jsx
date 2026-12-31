import { useState } from "react";
import Button from "../ui/Button";
import { useLists } from "../../hooks/useLists";
import styles from "./CreateNewListDialog.module.css";

function extractShareId(input) {
    const trimmed = input.trim();
    const match = trimmed.match(/\/share\/([^/?#]+)/);
    return match ? match[1] : trimmed;
}

export default function CreateNewListDialog({ onClose, setIsCreatingNew }) {
    const [mode, setMode] = useState("create"); // "create" | "import"
    const [name, setName] = useState("");
    const [shareInput, setShareInput] = useState("");
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { createList, importSharedList } = useLists();

    function switchMode(nextMode) {
        setMode(nextMode);
        setError("");
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");

        if (mode === "create") {
            if (!name.trim()) return;
            setIsSubmitting(true);
            try {
                await createList(name);
                setName("");
                if (setIsCreatingNew) setIsCreatingNew(false);
            } catch (err) {
                setError(err.message || "Failed to create playlist.");
            } finally {
                setIsSubmitting(false);
            }
        } else {
            const shareId = extractShareId(shareInput);
            if (!shareId) return;
            setIsSubmitting(true);
            try {
                await importSharedList(shareId);
                setShareInput("");
                if (setIsCreatingNew) setIsCreatingNew(false);
            } catch (err) {
                setError(err.message || "Failed to import playlist.");
            } finally {
                setIsSubmitting(false);
            }
        }
    }

    return (
        <div className={styles.dialog}>
            <div className={styles.header}>
                <h3 className={styles.title}>
                    {mode === "create" ? "New Playlist" : "Import Playlist"}
                </h3>
                {onClose && (
                    <Button className={styles.closeBtn} onClick={onClose}>
                        &times;
                    </Button>
                )}
            </div>

            <div className={styles.tabs}>
                <button
                    type="button"
                    className={`${styles.tab} ${mode === "create" ? styles.activeTab : ""}`}
                    onClick={() => switchMode("create")}
                >
                    Create New
                </button>
                <button
                    type="button"
                    className={`${styles.tab} ${mode === "import" ? styles.activeTab : ""}`}
                    onClick={() => switchMode("import")}
                >
                    Import Link
                </button>
            </div>

            <form onSubmit={handleSubmit} className={styles.form}>
                {error && <p className={styles.error}>{error}</p>}

                {mode === "create" ? (
                    <input
                        type="text"
                        className={styles.input}
                        placeholder="Enter playlist name..."
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        autoFocus
                    />
                ) : (
                    <input
                        type="text"
                        className={styles.input}
                        placeholder="Paste share link or list ID..."
                        value={shareInput}
                        onChange={(e) => setShareInput(e.target.value)}
                        autoFocus
                    />
                )}

                <div className={styles.actions}>
                    <Button
                        type="button"
                        className={styles.cancelBtn}
                        onClick={onClose}
                        disabled={isSubmitting}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        className={styles.createBtn}
                        disabled={
                            isSubmitting ||
                            (mode === "create"
                                ? !name.trim()
                                : !shareInput.trim())
                        }
                    >
                        {isSubmitting
                            ? mode === "create"
                                ? "Adding..."
                                : "Importing..."
                            : mode === "create"
                              ? "Add"
                              : "Import"}
                    </Button>
                </div>
            </form>
        </div>
    );
}
