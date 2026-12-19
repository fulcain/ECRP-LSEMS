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

export const copyBBCodeAndOpen = async ({
  bbCodeText,
  url,
  post,
}: CopyBBCodeAndOpenType) => {
  if (!bbCodeText) {
    toast.error("Invalid BBCode, try filling all the fields");
    return;
  }
  // Open the destination tab first, while the click's user gesture is still
  // active. Some browsers treat a `window.open` inside an async call chain as
  // not being a direct user gesture and block the popup, so the open has to
  // happen before any other work.
  const opened = window.open(url, "_blank");
  if (!opened) {
    toast.error(
      "Pop-up blocked - allow pop-ups for this site, then try again.",
    );
    return;
  }
  // The post's own target wins - a button can open a listing while the post
  // belongs on the topic the member filled in.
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
