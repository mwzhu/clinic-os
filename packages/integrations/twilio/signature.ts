import { createHmac, timingSafeEqual } from "node:crypto";

export type TwilioForm = URLSearchParams | Record<string, string | undefined>;

function formEntries(form: TwilioForm) {
  if (form instanceof URLSearchParams) {
    return Array.from(form.entries());
  }

  return Object.entries(form).filter((entry): entry is [string, string] => {
    return typeof entry[1] === "string";
  });
}

export function computeTwilioSignature(url: string, form: TwilioForm, authToken: string) {
  const signedPayload = formEntries(form)
    .sort(([left], [right]) => left.localeCompare(right))
    .reduce((payload, [key, value]) => `${payload}${key}${value}`, url);

  return createHmac("sha1", authToken).update(signedPayload).digest("base64");
}

export function verifyTwilioSignature(input: {
  url: string;
  form: TwilioForm;
  authToken?: string;
  signature: string | null;
  allowMissingToken?: boolean;
}) {
  if (!input.authToken) {
    return input.allowMissingToken === true;
  }

  if (!input.signature) {
    return false;
  }

  const expected = Buffer.from(
    computeTwilioSignature(input.url, input.form, input.authToken),
    "utf8"
  );
  const received = Buffer.from(input.signature, "utf8");

  return expected.length === received.length && timingSafeEqual(expected, received);
}
