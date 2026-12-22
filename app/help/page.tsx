import type { Metadata } from "next";
import Link from "next/link";
import { Backdrop } from "../_components/backdrop";
import { Icon, type IconName } from "../_components/icons";
import { SiteFooter } from "../_components/site-footer";
import { SiteHeader } from "../_components/site-header";
import { FaqExplorer, type FaqCategory } from "./faq-explorer";

export const metadata: Metadata = {
  title: "Help & Support | UNN Recruitment Portal",
  description:
    "How applicants are kept informed by email, answers to common questions and how to reach the Office of the Registrar, University of Nigeria, Nsukka.",
};

const contact = {
  email: "recruitment@unn.edu.ng",
  phone: "+234 800 000 0000",
  hours: "Monday – Friday, 8:00am – 4:00pm (WAT)",
  address: "Office of the Registrar, University of Nigeria, Nsukka 410001, Enugu State",
};

const topics: { icon: IconName; title: string; detail: string; href: string }[] = [
  {
    icon: "book",
    title: "Application Guidelines",
    detail: "Open a vacancy and view its guideline PDF.",
    href: "/vacancies",
  },
  {
    icon: "inbox",
    title: "Email Notifications",
    detail: "Which emails you will receive and when they arrive.",
    href: "#notifications",
  },
  {
    icon: "mail",
    title: "Missing an Email?",
    detail: "What to do if an update hasn’t reached your inbox.",
    href: "#emails",
  },
  {
    icon: "monitor",
    title: "Technical Support",
    detail: "Upload errors, form issues or anything not working.",
    href: "#contact",
  },
];

const notifications: { icon: IconName; title: string; when: string; detail: string }[] = [
  {
    icon: "check",
    title: "Application received",
    when: "Within minutes of submitting",
    detail: "Confirms your submission and gives you a unique application reference number.",
  },
  {
    icon: "search",
    title: "Screening update",
    when: "After the closing date",
    detail: "Tells you whether your application has progressed past initial screening.",
  },
  {
    icon: "calendar",
    title: "Invitation to interview",
    when: "If you are shortlisted",
    detail: "The date, time and venue of your interview or assessment, and what to bring.",
  },
  {
    icon: "award",
    title: "Final decision",
    when: "After assessment",
    detail: "The outcome of your application and, if successful, the next steps to appointment.",
  },
];

const inboxTips = [
  "Use an email address you check every day and can access for several months.",
  `Add ${contact.email} to your contacts so updates don’t land in spam.`,
  "Check your spam, junk and promotions folders regularly.",
  "Keep your acknowledgement email; its reference number identifies your application.",
];

const faqs: FaqCategory[] = [
  {
    id: "getting-started",
    title: "Getting started",
    items: [
      {
        question: "Do I need to create an account or sign in?",
        answer:
          "No. There is no applicant account, password or dashboard. You verify your email address, complete the application form, submit it, and every update is sent to that email address.",
      },
      {
        question: "Who can apply for positions on this portal?",
        answer:
          "Anyone who meets the minimum qualifications stated in a vacancy advertisement may apply. Each position lists its own requirements, so read the advertisement and the Application Guidelines carefully before you begin.",
      },
      {
        question: "Do I have to pay to apply?",
        answer:
          "No. Applying is free. The University will never ask you to pay for application forms, shortlisting, interviews or appointment letters.",
      },
      {
        question: "Can I apply for more than one position?",
        answer:
          "Yes. Submit a separate application for each position. Each one receives its own reference number and its own email updates.",
      },
    ],
  },
  {
    id: "documents",
    title: "Applications & documents",
    items: [
      {
        question: "Which documents will I need to upload?",
        answer:
          "Typically an application letter, a list of publications arranged in chronological order, all certificates claimed, a vision and mission statement of not more than two pages, and an NYSC discharge certificate or evidence of exception. The exact list is in the Application Guidelines for each position.",
      },
      {
        question: "What file formats and sizes are accepted?",
        answer:
          "Your application letter, list of publications and vision statement must be PDFs; certificates and NYSC evidence may be PDF, JPG or PNG. Each file can be up to 2 MB, except the publications list, which can be up to 5 MB. Scan documents clearly and in full, as unreadable files may delay screening.",
      },
      {
        question: "Can I save my application and finish it later?",
        answer:
          "There is no applicant account. Verify your email once, then return with the same address to continue from where you stopped. If an application with that email has already been submitted, the portal will say so.",
      },
      {
        question: "Can I change my application after submitting it?",
        answer:
          "Submitted applications are locked so that every candidate is screened on the same basis. If you notice an error before the closing date, email the Recruitment Unit and quote your application reference.",
      },
    ],
  },
  {
    id: "emails",
    title: "Email notifications",
    items: [
      {
        question: "I haven’t received my acknowledgement email. What should I do?",
        answer:
          "It usually arrives within a few minutes. Check your spam, junk and promotions folders first. If it still hasn’t arrived after an hour, email the Recruitment Unit with your full name, the position you applied for and the date you submitted.",
      },
      {
        question: "I entered the wrong email address. Can it be corrected?",
        answer:
          "Yes. Contact the Recruitment Unit from the correct address with your full name, phone number, the position you applied for and the date you submitted. Once your identity is confirmed, future updates will go to the new address.",
      },
      {
        question: "How do I know an email is genuinely from UNN?",
        answer:
          "Official emails come only from unn.edu.ng addresses, quote your application reference and never ask for payment, passwords or bank details. Forward anything suspicious to the Recruitment Unit.",
      },
      {
        question: "How will I know where my application stands?",
        answer:
          "You will receive an email at each stage: acknowledgement, screening, invitation (if shortlisted) and final decision. There is no portal to check, so keep an eye on your inbox.",
      },
    ],
  },
  {
    id: "privacy",
    title: "Privacy & security",
    items: [
      {
        question: "Why do I need to provide my NIN?",
        answer:
          "Your National Identification Number confirms your identity, prevents duplicate or impersonated applications and helps keep the process fair for everyone.",
      },
      {
        question: "How is my personal data protected?",
        answer:
          "Your data is encrypted in transit and at rest, only authorised staff of the Office of the Registrar can access it, and it is processed in line with the Nigeria Data Protection Act 2023.",
      },
      {
        question: "How long does the recruitment process take?",
        answer:
          "Timelines vary by position and are published with each vacancy advertisement. You will be emailed as soon as your application moves to a new stage.",
      },
    ],
  },
];

const contactCards: { icon: IconName; label: string; value: string; href?: string }[] = [
  { icon: "mail", label: "Email", value: contact.email, href: `mailto:${contact.email}` },
  {
    icon: "phone",
    label: "Phone",
    value: contact.phone,
    href: `tel:${contact.phone.replace(/\s/g, "")}`,
  },
  { icon: "clock", label: "Office hours", value: contact.hours },
  { icon: "mapPin", label: "Visit us", value: contact.address },
];

export default function HelpPage() {
  return (
    <div className="relative isolate flex min-h-dvh flex-col bg-unn-950 text-white">
      <Backdrop />
      <SiteHeader current="/help" />

      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-5 pb-20 sm:px-8">
        <section
          aria-labelledby="help-title"
          className="grid items-center gap-12 pt-14 sm:pt-20 lg:grid-cols-[1.1fr_0.9fr]"
        >
          <div className="max-w-2xl">
            <p className="inline-flex animate-rise items-center gap-2 rounded-full border border-unn-400/30 bg-unn-600/10 px-4 py-1.5 text-xs font-medium text-unn-200 sm:text-sm">
              <Icon name="help" className="size-4" />
              Help &amp; Support Centre
            </p>
            <h1
              id="help-title"
              className="mt-5 animate-rise font-display text-4xl font-semibold leading-[1.08] tracking-tight [animation-delay:80ms] sm:text-5xl lg:text-6xl"
            >
              No account. No password.{" "}
              <span className="bg-linear-to-r from-unn-200 via-unn-300 to-unn-400 bg-clip-text text-transparent">
                Every update in your inbox.
              </span>
            </h1>
            <p className="mt-5 max-w-xl animate-rise text-base leading-relaxed text-white/70 [animation-delay:160ms] sm:text-lg">
              Applying to UNN takes a single form. Once you submit, the Office of the Registrar
              keeps you informed by email at every stage, so there is nothing to sign in to or
              check.
            </p>
            <div className="mt-8 flex animate-rise flex-col gap-3 [animation-delay:240ms] sm:flex-row">
              <a
                href="#notifications"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-unn-600 px-7 font-semibold text-white transition-colors hover:bg-unn-500"
              >
                <Icon name="inbox" className="size-5" />
                How notifications work
              </a>
              <a
                href="#faq"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-7 font-medium backdrop-blur transition-colors hover:border-white/40 hover:bg-white/10"
              >
                Browse FAQs
              </a>
            </div>
          </div>

          <EmailPreview />
        </section>

        <ul className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {topics.map((topic) => (
            <li key={topic.title}>
              <Link
                href={topic.href}
                className="group flex h-full flex-col rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur transition-colors hover:border-unn-400/40 hover:bg-white/[0.07]"
              >
                <span className="grid size-11 place-items-center rounded-xl bg-unn-600/10 text-unn-300 ring-1 ring-unn-400/25">
                  <Icon name={topic.icon} className="size-5" />
                </span>
                <span className="mt-4 flex items-center gap-2 font-semibold">
                  {topic.title}
                  <Icon
                    name="arrowRight"
                    className="size-4 text-white/30 transition-all group-hover:translate-x-0.5 group-hover:text-unn-300"
                  />
                </span>
                <span className="mt-1 text-sm leading-relaxed text-white/55">{topic.detail}</span>
              </Link>
            </li>
          ))}
        </ul>

        <section
          id="notifications"
          aria-labelledby="notifications-title"
          className="mt-24 scroll-mt-8"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-unn-300">
              How you&rsquo;ll hear from us
            </p>
            <h2
              id="notifications-title"
              className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl"
            >
              Four emails, from submission to decision
            </h2>
            <p className="mt-3 leading-relaxed text-white/60">
              Each email is sent from <span className="font-mono text-white/80">{contact.email}</span>{" "}
              and quotes your application reference.
            </p>
          </div>

          <ol className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {notifications.map((step, index) => (
              <li
                key={step.title}
                className="relative rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur"
              >
                {index < notifications.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="absolute left-[calc(100%+1px)] top-11 hidden h-px w-4 bg-unn-600/50 lg:block"
                  />
                )}
                <div className="flex items-center justify-between">
                  <span className="grid size-11 place-items-center rounded-xl bg-unn-600 text-white">
                    <Icon name={step.icon} className="size-5" />
                  </span>
                  <span className="font-display text-3xl font-semibold text-white/15">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-5 font-semibold">{step.title}</h3>
                <p className="mt-1 text-xs font-medium uppercase tracking-[0.12em] text-unn-300/90">
                  {step.when}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-white/60">{step.detail}</p>
              </li>
            ))}
          </ol>

          <div className="mt-6 grid gap-6 rounded-2xl border border-unn-400/30 bg-unn-600/[0.07] p-6 lg:grid-cols-[auto_1fr] lg:items-start lg:gap-10 sm:p-8">
            <div className="flex items-center gap-4 lg:max-w-56 lg:flex-col lg:items-start">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-unn-600/15 text-unn-300">
                <Icon name="inbox" className="size-5" />
              </span>
              <h3 className="font-display text-xl font-semibold">Keep your inbox ready</h3>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2">
              {inboxTips.map((tip) => (
                <li key={tip} className="flex gap-3 text-sm leading-relaxed text-white/75">
                  <Icon name="check" className="mt-0.5 size-4 shrink-0 text-unn-300" />
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <aside
          aria-label="Fraud warning"
          className="mt-8 flex gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-5 sm:items-center"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-red-400/10 text-red-300">
            <Icon name="alert" className="size-5" />
          </span>
          <p className="text-sm leading-relaxed text-white/80">
            <strong className="font-semibold text-white">Beware of recruitment fraud.</strong> UNN
            never charges applicants a fee and never asks for passwords or bank details. Trust only
            emails from <span className="font-mono">unn.edu.ng</span> addresses that quote your
            application reference.
          </p>
        </aside>

        <section id="faq" aria-labelledby="faq-title" className="mt-24 scroll-mt-8">
          <h2 id="faq-title" className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Frequently asked questions
          </h2>
          <p className="mt-2 text-white/60">Search or browse by topic.</p>
          <div className="mt-8">
            <FaqExplorer categories={faqs} />
          </div>
        </section>

        <section id="contact" aria-labelledby="contact-title" className="mt-24 scroll-mt-8">
          <div className="overflow-hidden rounded-3xl border border-white/10 bg-linear-to-br from-unn-700/60 to-unn-900/60 p-6 backdrop-blur sm:p-10">
            <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
              <div>
                <h2
                  id="contact-title"
                  className="font-display text-3xl font-semibold tracking-tight sm:text-4xl"
                >
                  Still need help?
                </h2>
                <p className="mt-3 max-w-md leading-relaxed text-white/70">
                  The Recruitment Unit responds to enquiries within two working days. Quote the
                  application reference from your acknowledgement email so we can assist you
                  faster.
                </p>
                <a
                  href={`mailto:${contact.email}`}
                  className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-unn-600 px-7 font-semibold text-white transition-colors hover:bg-unn-500"
                >
                  <Icon name="mail" className="size-5" />
                  Email the Recruitment Unit
                </a>
              </div>

              <ul className="grid gap-3 sm:grid-cols-2">
                {contactCards.map((card) => {
                  const body = (
                    <>
                      <Icon name={card.icon} className="size-5 text-unn-300" />
                      <span className="mt-3 block text-xs font-medium uppercase tracking-[0.14em] text-white/45">
                        {card.label}
                      </span>
                      <span className="mt-1 block break-words text-sm leading-relaxed">
                        {card.value}
                      </span>
                    </>
                  );
                  const className =
                    "block h-full rounded-2xl border border-white/10 bg-unn-950/40 p-5 transition-colors";
                  return (
                    <li key={card.label}>
                      {card.href ? (
                        <a href={card.href} className={`${className} hover:border-unn-400/40`}>
                          {body}
                        </a>
                      ) : (
                        <div className={className}>{body}</div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

function EmailPreview() {
  return (
    <figure
      aria-label="Example acknowledgement email"
      className="relative hidden animate-rise [animation-delay:200ms] lg:block"
    >
      <div className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-unn-600/10 blur-3xl" />
      <div className="absolute -right-3 -top-3 z-10 grid size-10 place-items-center rounded-full bg-unn-600 text-white shadow-lg shadow-unn-500/40">
        <Icon name="bell" className="size-5" />
      </div>
      <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] shadow-2xl shadow-black/40 backdrop-blur-xl">
        <div className="flex items-center gap-2 border-b border-white/10 px-5 py-3">
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="ml-3 text-xs text-white/40">Inbox</span>
        </div>
        <div className="p-6">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-unn-600 font-display text-sm font-semibold text-unn-200">
              UN
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-3">
                <p className="truncate text-sm font-semibold">UNN Recruitment</p>
                <p className="shrink-0 text-xs text-white/40">Just now</p>
              </div>
              <p className="truncate text-xs text-white/45">recruitment@unn.edu.ng</p>
            </div>
          </div>
          <p className="mt-5 font-semibold">Application received: Lecturer II, Computer Science</p>
          <div className="mt-3 space-y-3 text-sm leading-relaxed text-white/60">
            <p>Dear Applicant,</p>
            <p>
              Thank you for applying to the University of Nigeria, Nsukka. Your application has been
              received and will be reviewed after the closing date.
            </p>
          </div>
          <div className="mt-5 flex items-center justify-between rounded-xl border border-unn-400/25 bg-unn-600/[0.08] px-4 py-3">
            <span className="text-xs uppercase tracking-[0.14em] text-white/50">Your reference</span>
            <span className="font-mono text-sm font-semibold text-unn-200">UNN/REC/26/00418</span>
          </div>
          <p className="mt-4 text-xs text-white/40">
            Keep this email. All further updates will be sent to this address.
          </p>
        </div>
      </div>
      <figcaption className="sr-only">
        Sample of the acknowledgement email sent immediately after you submit an application.
      </figcaption>
    </figure>
  );
}
