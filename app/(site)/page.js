import Link from "next/link";
import FeaturedServices from "@/components/home/FeaturedServices";
import CategoriesSection from "@/components/home/CategoriesSection";

export const metadata = {
  title: "SalonBook - Book Salon Services Online",
};

const steps = [
  {
    title: "1. Choose a service",
    text: "Browse our treatments, compare prices and durations, and pick what suits you.",
  },
  {
    title: "2. Request a time",
    text: "Select a date and an open time slot. We confirm your request quickly.",
  },
  {
    title: "3. Pay and relax",
    text: "Once confirmed, pay securely online and simply show up for your appointment.",
  },
];

export default function HomePage() {
  return (
    <>
      <section
        className="bg-rose-900 bg-cover bg-center"
        style={{
          backgroundImage:
            "linear-gradient(rgba(76,5,25,0.70), rgba(76,5,25,0.70)), url('/hero.jpg')",
        }}
      >
        <div className="mx-auto flex max-w-7xl flex-col items-start px-4 py-24 text-white md:py-36">
          <h1 className="max-w-2xl text-4xl font-bold leading-tight md:text-6xl">
            Look good. Feel great. Book in minutes.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-rose-100">
            Discover professional salon services, pick a time that suits you and
            manage every appointment online with SalonBook.
          </p>
          <Link
            href="/services"
            className="mt-8 rounded-lg bg-white px-6 py-3 font-semibold text-rose-700 hover:bg-rose-50"
          >
            Explore Salon Services
          </Link>
        </div>
      </section>

      <FeaturedServices />
      <CategoriesSection />

      <section className="mx-auto max-w-7xl px-4 py-16">
        <h2 className="text-center text-3xl font-bold text-rose-800">How It Works</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {steps.map((step) => (
            <div key={step.title} className="rounded-2xl bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-rose-700">{step.title}</h3>
              <p className="mt-2 text-sm text-gray-600">{step.text}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}