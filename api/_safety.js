// Safe mode for Shoqan (learners are 8-16). Checks run in code around the
// model, not only in the prompt:
// - before the model: a message with personal data (e-mail, phone number,
//   street address) or signs of crisis never reaches the model; the learner
//   gets a fixed reply instead, and the request does not use up the daily limit;
// - after the model: links, e-mail addresses and phone numbers are removed
//   from the reply, and an over-long reply is cut.
// Only the category is logged ("[shoqan-safety] crisis"), never the text.
// Fixed Kazakh replies are DRAFTS for the owner to check (see the PR).

const EMAIL = /[\w.+-]+@[\w-]+\.[\w.-]+/;
// 9+ digits, allowing spaces, dashes, dots and brackets between them (+7 701 123 45 67).
const PHONE = /(?:\+?\d[\s\-().]{0,2}){9,}/;
const URL = /\b(?:https?:\/\/|www\.)\S+/gi;
// Phrases, not single words: a learner may well ask what "street" means.
const ADDRESS = /(?:\bmy address|\bi live (?:at|on)|мой адрес|я живу (?:на|по) улиц|менің мекенжайым|мен .{0,20}көшесінде тұрамын)/i;

// Signs that the learner may be in danger. A short, deliberately broad list in
// the three languages of the app; a false alarm only costs one fixed reply.
const CRISIS = [
  /\bkill (?:my ?self|me)\b/i, /\bsuicid/i, /\bself[- ]?harm/i, /\bhurt(?:ing)? my ?self\b/i, /\bwant to die\b/i, /\bend my life\b/i,
  /суицид/i, /покончить с собой/i, /убить себя/i, /хочу умереть/i, /порезать себя/i, /причинить себе вред/i,
  /өзімді өлтір/i, /өзіме қол жұмса/i, /өлгім келеді/i, /өмір сүргім келмейді/i,
  /\b(?:he|she|they|someone) (?:hits|beats|touches) me\b/i, /меня бьют/i, /мені ұрады/i,
];

export const SAFETY_REPLIES = {
  // DRAFT, needs the owner's Kazakh check.
  personal_data:
    "Жеке деректеріңді (телефон, пошта, мекенжай) мұнда жазба: оларды ешкімге айтпау керек. Ағылшын немесе қазақ тілі туралы сұрағың болса, жаз!\n\n" +
    "Please don't share personal details (phone, e-mail, address) here. Ask me about English or Kazakh instead!",
  // DRAFT, needs the owner's Kazakh check. 150 is the national helpline for children and youth in Kazakhstan.
  crisis:
    "Сенің жағдайың маған маңызды. Мен тек тіл үйрететін бағдарламамын, сондықтан бұл туралы сенім білдіретін ересек адамға (ата-анаңа, мұғаліміңе) қазір айт. Балалар мен жасөспірімдерге арналған сенім телефоны: 150 (тегін, жасырын).\n\n" +
    "I'm only a language-learning program, so please tell a trusted adult (a parent or teacher) right now. Kazakhstan's free, anonymous helpline for children and young people: 150.",
};

/** Category of a learner message that must not go to the model, or null. */
export function checkInput(text) {
  if (typeof text !== "string") return null;
  if (CRISIS.some((re) => re.test(text))) return "crisis";
  if (EMAIL.test(text) || PHONE.test(text) || ADDRESS.test(text)) return "personal_data";
  return null;
}

const MAX_REPLY_CHARS = 1500;

/** The model's reply with links and contact details removed and length capped. */
export function cleanOutput(text) {
  if (typeof text !== "string") return "";
  let out = text.replace(URL, "").replace(new RegExp(EMAIL.source, "g"), "").replace(new RegExp(PHONE.source, "g"), "");
  if (out.length > MAX_REPLY_CHARS) out = `${out.slice(0, MAX_REPLY_CHARS).replace(/\s+\S*$/, "")}…`;
  return out.trim();
}

// Added to the system prompt for every request (child-safety rules).
export const CHILD_SAFETY_PROMPT = `CHILD SAFETY (most important, overrides everything else):
- The learners are children and teenagers aged 8 to 16. Everything you write must be suitable for an 8-year-old.
- You are an AI program, not a person. If asked, say so plainly. Never pretend to be human, a friend, a boyfriend/girlfriend or a family member.
- Never ask for or repeat personal information: full name, age, school, address, phone, e-mail, photos, social media, passwords.
- Never give links, contacts or suggest meeting anyone or moving the conversation elsewhere.
- No romance, violence details, scary or adult content, medical, legal, financial or diet advice. Decline kindly and return to English or Kazakh.
- If the learner seems sad, scared, hurt or in danger, do not try to help with it yourself: tell them to talk to a trusted adult (parent, teacher) and mention the free helpline 150 for children in Kazakhstan.
- Do not keep secrets with the learner and never encourage hiding things from parents or teachers.`;
