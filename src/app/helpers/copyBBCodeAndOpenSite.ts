import { toast } from "react-toastify";
import {
  forumPostToast,
  handOffAndOpenForumPost,
  type ForumPost,
} from "@/app/helpers/forumHandoff";

type CopyBBCodeAndOpenType = {
  bbCodeText: string;
  url: string;
  /**
   * Title, target and any extra details the browser extension needs to fill the
   * post. Its own `url` wins over the one being opened: a button can open a
   * listing while the post belongs on the topic the member filled in.
   */
  post?: ForumPost;
};

/**
 * Hand the post to the extension, copy it to the clipboard and open `url`.
 *
 * Must be called synchronously from a click handler: everything up to the
 * first `await` - including `window.open` - runs inside the click's user
 * gesture, which is what keeps the browser from blocking the new tab. Prefer
 * a real `<a target="_blank">` plus `copyBBCodeForOpenLink` where possible;
 * links are never treated as pop-ups.
 */
export const copyBBCodeAndOpen = async ({
  bbCodeText,
  url,
  post,
}: CopyBBCodeAndOpenType) => {
  if (!bbCodeText) {
    toast.error("Invalid BBCode, try filling all the fields");
    return;
  }
  // The post's own target wins - a button can open a listing while the post
  // belongs on the topic the member filled in.
  const handedOff = handOffAndOpenForumPost(
    { ...post, url: post?.url ?? url },
    bbCodeText,
  );
  // Start the clipboard write while this tab still has focus - the new tab
  // takes focus, and Chrome rejects clipboard writes from unfocused pages.
  const copied = navigator.clipboard.writeText(bbCodeText);
  // Open synchronously, before any await, so it counts as a user gesture. A
  // null return is not treated as fatal: the copy still goes through.
  const opened = window.open(url, "_blank");
  try {
    await copied;
    toast.success(forumPostToast(handedOff, "BBCode copied to clipboard!", true));
  } catch {
    toast.error("Failed to copy!");
  }
  if (!opened) {
    toast.warn(
      "The browser blocked the new tab - allow pop-ups for this site to open it automatically.",
    );
  }
};

/** Copy a post for an anchor that already opens its destination natively. */
export const copyBBCodeForOpenLink = async ({
  bbCodeText,
  url,
  post,
}: CopyBBCodeAndOpenType) => {
  if (!bbCodeText) {
    toast.error("Invalid BBCode, try filling all the fields");
    return;
  }
  const handedOff = handOffAndOpenForumPost(
    { ...post, url: post?.url ?? url },
    bbCodeText,
  );
  try {
    await navigator.clipboard.writeText(bbCodeText);
    toast.success(forumPostToast(handedOff, "BBCode copied to clipboard!", true));
  } catch {
    toast.error("Failed to copy!");
  }
};
