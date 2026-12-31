import { useEffect, useState } from "react";
import {
    Check,
    Copy,
    Loader2,
    Pencil,
    Share2,
    Trash2,
} from "lucide-react";
import Button from "../ui/Button";
import { useLists } from "../../hooks/useLists";
import styles from "./PlaylistActionDialogs.module.css";

function ModalShell({ title, icon, onClose, children }) {
    useEffect(() => {
        function handleKeyDown(e) {
            if (e.key === "Escape") onClose();
        }
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [onClose]);

    return (
        <div className={styles.backdrop} onClick={onClose}>
            <div className={styles.card} onClick={(e) => e.stopPropagation()}>
                <div className={styles.header}>
                    <div className={styles.titleRow}>
                        {icon}
                        <h3 className={styles.title}>{title}</h3>
                    </div>
                    <Button
                        type="button"
                        className={styles.closeBtn}
                        onClick={onClose}
                        aria-label="Close dialog"
                    >
                        &times;
                    </Button>
                </div>
                {children}
            </div>
        </div>
    );
}

export function EditListDialog({ list, onClose }) {
    const [name, setName] = useState(list.name);
    const [error, setError] = useState("");
    const [isSaving, setIsSaving] = useState(false);
    const { updateList } = useLists();

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setIsSaving(true);

        try {
            await updateList(list.id, name);
            onClose();
        } catch (err) {
            setError(err.message || "Failed to update list name.");
        } finally {
            setIsSaving(false);
        }
    }

    return (
        <ModalShell
            title="Edit Playlist Name"
            icon={<Pencil size={16} className={styles.accentIcon} />}
            onClose={onClose}
        >
            <form onSubmit={handleSubmit} className={styles.body}>
                {error && <p className={styles.error}>{error}</p>}

                <input
                    type="text"
                    className={styles.input}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter playlist name..."
                    autoFocus
                />

                <div className={styles.actions}>
                    <Button
                        type="button"
                        className={styles.cancelBtn}
                        onClick={onClose}
                        disabled={isSaving}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        className={styles.primaryBtn}
                        disabled={isSaving || !name.trim()}
                    >
                        {isSaving ? "Saving..." : "Save"}
                    </Button>
                </div>
            </form>
        </ModalShell>
    );
}

export function ShareListDialog({ list, onClose }) {
    const [shareUrl, setShareUrl] = useState("");
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [copied, setCopied] = useState(false);
    const { shareList } = useLists();

    useEffect(() => {
        let isMounted = true;

        async function generateLink() {
            setIsLoading(true);
            setError("");
            try {
                const url = await shareList(list.id);
                if (isMounted) setShareUrl(url || "");
            } catch (err) {
                if (isMounted) {
                    setError(err.message || "Could not generate share link.");
                }
            } finally {
                if (isMounted) setIsLoading(false);
            }
        }

        generateLink();
        return () => {
            isMounted = false;
        };
    }, [list.id, shareList]);

    async function handleCopy() {
        if (!shareUrl) return;
        try {
            await navigator.clipboard.writeText(shareUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            setError("Couldn't copy automatically. Please copy the link manually.");
        }
    }

    return (
        <ModalShell
            title="Share Playlist"
            icon={<Share2 size={16} className={styles.accentIcon} />}
            onClose={onClose}
        >
            <div className={styles.body}>
                <p className={styles.description}>
                    Anyone with this link can view and import a copy of{" "}
                    <strong>{list.name}</strong>.
                </p>

                {error && <p className={styles.error}>{error}</p>}

                {isLoading ? (
                    <div className={styles.loadingRow}>
                        <Loader2 size={16} className={styles.spinner} />
                        <span>Creating shareable link...</span>
                    </div>
                ) : (
                    shareUrl && (
                        <div className={styles.linkRow}>
                            <input
                                type="text"
                                className={`${styles.input} ${styles.linkInput}`}
                                value={shareUrl}
                                readOnly
                                onFocus={(e) => e.target.select()}
                            />
                            <Button
                                type="button"
                                className={styles.copyBtn}
                                onClick={handleCopy}
                            >
                                {copied ? (
                                    <>
                                        <Check size={15} />
                                        <span>Copied</span>
                                    </>
                                ) : (
                                    <>
                                        <Copy size={15} />
                                        <span>Copy</span>
                                    </>
                                )}
                            </Button>
                        </div>
                    )
                )}

                <div className={styles.actions}>
                    <Button
                        type="button"
                        className={styles.cancelBtn}
                        onClick={onClose}
                    >
                        Close
                    </Button>
                </div>
            </div>
        </ModalShell>
    );
}

export function DeleteListDialog({ list, onClose, onSwitchToShare }) {
    const [error, setError] = useState("");
    const [isDeleting, setIsDeleting] = useState(false);
    const { deleteList } = useLists();

    async function handleDelete() {
        setError("");
        setIsDeleting(true);

        try {
            await deleteList(list.id);
            onClose();
        } catch (err) {
            setError(err.message || "Failed to delete playlist.");
            setIsDeleting(false);
        }
    }

    return (
        <ModalShell
            title="Delete Playlist"
            icon={<Trash2 size={16} className={styles.dangerIcon} />}
            onClose={onClose}
        >
            <div className={styles.body}>
                <p className={styles.description}>
                    Are you sure you want to delete{" "}
                    <strong>{list.name}</strong>? This action cannot be undone.
                </p>

                {error && <p className={styles.error}>{error}</p>}

                <button
                    type="button"
                    className={styles.sharePromptBtn}
                    onClick={onSwitchToShare}
                >
                    <Share2 size={15} />
                    <span>Make your list shareable before deletion</span>
                </button>

                <div className={styles.actions}>
                    <Button
                        type="button"
                        className={styles.cancelBtn}
                        onClick={onClose}
                        disabled={isDeleting}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="button"
                        className={styles.deleteBtn}
                        onClick={handleDelete}
                        disabled={isDeleting}
                    >
                        {isDeleting ? "Deleting..." : "Delete"}
                    </Button>
                </div>
            </div>
        </ModalShell>
    );
}
