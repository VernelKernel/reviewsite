export type MailNotice = { subject: string; text: string; html: string };

export function reviewCreatedNotice(input: { title: string; reviewUrl: string }): MailNotice {
  const paragraphs = [
    `Your review of ${input.title} is now part of the record on Frame.`,
    "Come back to read how other people saw this work, and to write about another title.",
  ];
  return {
    subject: `Your review of ${input.title} is on Frame`,
    text: [...paragraphs, "", input.reviewUrl].join("\n"),
    html: noticeHtml("Your review is on Frame", paragraphs, { href: input.reviewUrl, label: "Read your review" }),
  };
}

export function inclusionReceiptNotice(input: { title: string; accountUrl: string }): MailNotice {
  const paragraphs = [
    `Your review of ${input.title} is saved on your account. It stays with you, and it is separate from the community tally.`,
    "You asked us to add this title to the library. When we have added it, open your account, choose this review, and select the library title. Your enjoyment, execution, and written review move onto that title. The library keeps the title, platform, and genre.",
    "We will use the details you sent to look the title up. Adding a title takes some time.",
  ];
  return {
    subject: `We have your request to add ${input.title}`,
    text: [...paragraphs, "", input.accountUrl].join("\n"),
    html: noticeHtml(`Request to add ${input.title}`, paragraphs, { href: input.accountUrl, label: "Open your account" }),
  };
}

export function inclusionRequestNotice(input: {
  title: string;
  kind: string;
  platform: string | null;
  genre: string | null;
  email: string;
  reviewUrl: string;
}): MailNotice {
  const paragraphs = [
    `${input.email} asked Frame to add a title to the library.`,
    `Title: ${input.title}`,
    `Kind: ${input.kind}`,
    `Platform: ${input.platform?.trim() || "Not specified"}`,
    `Genre: ${input.genre?.trim() || "Not specified"}`,
  ];
  return {
    subject: `Add ${input.title} to the Frame library`,
    text: [...paragraphs, "", input.reviewUrl].join("\n"),
    html: noticeHtml("Add a title to the library", paragraphs, { href: input.reviewUrl, label: "Open the account review" }),
  };
}

function noticeHtml(heading: string, paragraphs: string[], link: { href: string; label: string }): string {
  const body = paragraphs
    .map((paragraph) => `<p style="margin:0 0 16px;font-family:sans-serif;font-size:16px;line-height:1.5;">${escapeHtml(paragraph)}</p>`)
    .join("");
  const href = escapeHtml(link.href);
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>${escapeHtml(heading)}</title>
  </head>
  <body style="margin:0;padding:32px 16px;background:#f4f1ea;color:#1c1915;font-family:Georgia,serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#fffdf8;border:1px solid #d9d2c5;padding:32px;">
            <tr>
              <td>
                <p style="margin:0 0 8px;font-family:sans-serif;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#6b645b;">Frame</p>
                <h1 style="margin:0 0 16px;font-size:28px;font-weight:500;line-height:1.2;">${escapeHtml(heading)}</h1>
                ${body}
                <p style="margin:8px 0 0;"><a href="${href}" style="font-family:sans-serif;font-size:16px;color:#1c1915;">${escapeHtml(link.label)}</a></p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function escapeHtml(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}
