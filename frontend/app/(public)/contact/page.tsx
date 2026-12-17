import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  ClipboardList,
  FileText,
  Headset,
  MessagesSquare,
  Settings2,
} from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import ContactInformation from "@/components/contact/ContactInformation";
import ContactForm from "@/components/contact/ContactForm";
import { getPublishedCatalogue } from "@/lib/product-catalogue";
import type { ProductSummary } from "@/lib/products";

const PROCESS_STEPS = [
  {
    number: "01",
    icon: ClipboardList,
    title: "We Review Your Requirement",
    description:
      "Our team reads the details you share — application, fluid, flow rate and pressure — so we understand what you need.",
  },
  {
    number: "02",
    icon: MessagesSquare,
    title: "We Get in Touch",
    description:
      "A member of our team contacts you to discuss your application and clarify any details before proposing a solution.",
  },
  {
    number: "03",
    icon: Settings2,
    title: "We Recommend a Pump",
    description:
      "We suggest the most suitable pump and configuration for your duty, along with a quotation where required.",
  },
] as const;

const HERO_FEATURES = [
  { icon: Headset, label: "Get Expert Advice" },
  { icon: Settings2, label: "Discuss Your Requirements" },
  { icon: FileText, label: "Receive a Custom Quotation" },
] as const;

async function ContactFormLoader() {
  const products: ProductSummary[] = (await getPublishedCatalogue()).map(({ slug, name }) => ({
    slug,
    name,
    image: null,
    category: null,
  }));

  return <ContactForm products={products} />;
}

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact Pumpsquare Systems LLP — Plot No. 1903, Phase IV, G.I.D.C Estate, Via Anand, Vithal Udyog Nagar - 388121, Gujarat, India. Phone: +91 93272 64813.",
};

export default function ContactPage() {
  return (
    <>
      <section
        aria-labelledby="contact-hero-heading"
        className="relative isolate overflow-hidden bg-[linear-gradient(135deg,#FFFFFF_0%,#F4F9FF_55%,#EAF3FB_100%)]"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -left-24 top-24 h-64 w-64 rounded-full bg-primary-soft/60 blur-3xl" />
          <div className="absolute right-[38%] top-10 h-40 w-40 rounded-full bg-accent/10 blur-2xl" />
        </div>

        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-8 px-4 pb-10 pt-32 sm:px-6 sm:pb-12 sm:pt-36 lg:min-h-[480px] lg:grid-cols-[1.1fr_0.9fr] lg:gap-6 lg:px-8 lg:pb-10 lg:pt-28">
          <div className="max-w-2xl">
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                <li className="flex items-center gap-2">
                  <Link href="/" className="text-primary transition-colors hover:text-primary-dark">
                    Home
                  </Link>
                </li>
                <li className="flex items-center gap-2">
                  <span aria-hidden="true" className="text-accent-dark">
                    /
                  </span>
                  <span className="font-semibold text-primary-deep" aria-current="page">
                    Contact Us
                  </span>
                </li>
              </ol>
            </nav>

            <span
              aria-hidden="true"
              className="mt-8 block h-1 w-16 rounded-full bg-accent"
            />
            <h1
              id="contact-hero-heading"
              className="mt-5 font-display text-4xl font-bold tracking-tight text-primary-deep sm:text-5xl lg:text-[3.5rem]"
            >
              Contact Us
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              Connect with our engineering team for product enquiries, technical
              guidance and tailored pumping solutions.
            </p>

            <div className="mt-9 grid gap-4 sm:grid-cols-3 sm:gap-0">
              {HERO_FEATURES.map((feature, index) => (
                <div
                  key={feature.label}
                  className={[
                    "flex items-start gap-3 sm:pr-5",
                    index > 0 ? "sm:border-l sm:border-line sm:pl-5" : "",
                  ].join(" ")}
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary ring-1 ring-primary/10">
                    <feature.icon aria-hidden="true" className="size-5" />
                  </span>
                  <span className="pt-0.5 text-sm font-semibold leading-snug text-primary-deep">
                    {feature.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative mx-auto flex w-full max-w-[34rem] items-end justify-center lg:max-w-none lg:justify-end">
            <div
              aria-hidden="true"
              className="absolute inset-x-[4%] bottom-[6%] top-[8%] sm:inset-x-[8%] lg:inset-x-0 lg:bottom-[4%] lg:left-[8%] lg:right-0 lg:top-[6%]"
            >
              <svg
                className="h-full w-full drop-shadow-[0_18px_40px_rgba(0,59,92,0.18)]"
                viewBox="0 0 520 420"
                preserveAspectRatio="none"
              >
                <path
                  d="M88 52C150 8 286 -10 392 34C468 66 512 138 498 228C482 332 398 398 286 408C170 418 62 372 34 272C10 186 28 96 88 52Z"
                  fill="#003B5C"
                />
                <path
                  d="M108 68C168 28 292 14 384 56C452 88 486 150 472 228C456 318 382 372 286 380C184 388 90 346 66 260C44 184 58 104 108 68Z"
                  fill="none"
                  stroke="#FFD100"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <path
                  d="M410 74L452 52"
                  stroke="#8BB8EE"
                  strokeOpacity="0.45"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <circle cx="456" cy="48" r="4" fill="#FFD100" />
              </svg>
            </div>

            <div className="relative z-10 w-full px-4 pb-2 pt-6 sm:px-8 lg:px-0 lg:pb-0 lg:pt-4">
              <Image
                src="/images/Industrial_Blue_Pump_Assembly-removebg-preview.png"
                alt="Pumpsquare industrial blue pump assembly"
                width={900}
                height={900}
                priority
                sizes="(min-width: 1024px) 42vw, (min-width: 640px) 70vw, 92vw"
                className="mx-auto h-auto w-full max-w-[30rem] object-contain drop-shadow-[0_24px_28px_rgba(0,30,50,0.28)] lg:max-w-[34rem]"
              />
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Contact details and enquiry form" className="bg-surface py-20 sm:py-24">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-8 lg:grid-cols-5">
            <Reveal className="lg:col-span-2">
              <ContactInformation />
            </Reveal>
            <Reveal delay={100} className="lg:col-span-3">
              <Suspense
                fallback={
                  <div className="h-[640px] rounded-xl border border-line bg-white shadow-sm" />
                }
              >
                <ContactFormLoader />
              </Suspense>
            </Reveal>
          </div>
        </div>
      </section>

      <section aria-labelledby="process-heading" className="bg-primary-soft py-16 sm:py-20">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <h2
              id="process-heading"
              className="font-display text-2xl font-bold tracking-tight text-primary-deep sm:text-3xl"
            >
              What Happens After You Contact Us?
            </h2>
            <span
              aria-hidden="true"
              className="mt-4 block h-1 w-14 rounded-full bg-accent"
            />
            <ol className="mt-10 grid gap-6 md:grid-cols-3">
              {PROCESS_STEPS.map((step) => (
                <li
                  key={step.title}
                  className="rounded-xl border border-white/60 bg-white p-6 shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-display text-2xl font-bold text-accent">
                      {step.number}
                    </span>
                    <span className="grid size-10 place-items-center rounded-lg bg-primary-soft text-primary">
                      <step.icon aria-hidden="true" className="size-5" />
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-primary-deep">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink">
                    {step.description}
                  </p>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="location-heading" className="bg-white py-20 sm:py-24">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <h2
              id="location-heading"
              className="font-display text-2xl font-bold tracking-tight text-primary-deep sm:text-3xl"
            >
              Our Location
            </h2>
            <span
              aria-hidden="true"
              className="mt-4 block h-1 w-14 rounded-full bg-accent"
            />
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">
              Plot No. 1903, Phase IV, G.I.D.C Estate, Via Anand, Vithal Udyog
              Nagar - 388121, Gujarat, India.
            </p>
            <div className="mt-8 overflow-hidden rounded-xl border border-line shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line bg-white px-6 py-4">
                <h3 className="font-display text-base font-bold text-ink">
                  Vithal Udyog Nagar &ndash; 388121, Gujarat, India
                </h3>
                <a
                  href="https://www.google.com/maps/place/Pumpsquare+Systems+LLP/@22.5268925,72.9178051,16.76z/data=!4m12!1m5!3m4!2zMjLCsDMxJzU1LjciTiA3MsKwNTUnMTEuMyJF!8m2!3d22.5321503!4d72.9198178!3m5!1s0x395e4deb1ce8ebdb:0xadab8708d1c8ea07!8m2!3d22.5265986!4d72.9192599!16s%2Fg%2F12q4t9y3q?hl=en-US&entry=ttu&g_ep=EgoyMDI2MTIxNC4wIKXMDSoASAFQAw%3D%3D"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-primary transition-colors hover:text-accent"
                >
                  Get Directions
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                </a>
              </div>
              <iframe
                title="Map showing Pumpsquare Systems LLP, Vithal Udyog Nagar, Gujarat"
                src="https://www.google.com/maps?q=22.5265986,72.9192599&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-[380px] w-full border-0 sm:h-[440px]"
              />
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
