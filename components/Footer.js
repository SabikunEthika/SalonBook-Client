import Link from "next/link";
import {
  FaClock,
  FaEnvelope,
  FaFacebookF,
  FaInstagram,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaTwitter,
} from "react-icons/fa";
import { SALON } from "@/lib/siteInfo";

export default function Footer() {
  const social =
    "flex h-9 w-9 items-center justify-center rounded-full bg-rose-800 text-white transition hover:bg-rose-600";

  return (
    <footer className="bg-rose-950 text-rose-100">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <h3 className="text-2xl font-bold text-white">SalonBook</h3>
          <p className="mt-3 text-sm text-rose-200">{SALON.description}</p>
          <div className="mt-5 flex gap-3">
            <a href={SALON.socials.facebook} target="_blank" rel="noreferrer" aria-label="Facebook" className={social}>
              <FaFacebookF />
            </a>
            <a href={SALON.socials.instagram} target="_blank" rel="noreferrer" aria-label="Instagram" className={social}>
              <FaInstagram />
            </a>
            <a href={SALON.socials.twitter} target="_blank" rel="noreferrer" aria-label="Twitter" className={social}>
              <FaTwitter />
            </a>
          </div>
        </div>

        <div>
          <h4 className="font-semibold text-white">Quick Links</h4>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/" className="hover:text-white">Home</Link></li>
            <li><Link href="/services" className="hover:text-white">Browse Services</Link></li>
            <li><Link href="/signin" className="hover:text-white">Sign In</Link></li>
            <li><Link href="/signup" className="hover:text-white">Sign Up</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-white">Contact Us</h4>
          <ul className="mt-3 space-y-3 text-sm">
            <li className="flex items-start gap-2">
              <FaMapMarkerAlt className="mt-1 shrink-0" />
              <span>{SALON.address}</span>
            </li>
            <li className="flex items-center gap-2">
              <FaPhoneAlt className="shrink-0" />
              <span>{SALON.phone}</span>
            </li>
            <li className="flex items-center gap-2">
              <FaEnvelope className="shrink-0" />
              <span>{SALON.email}</span>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-white">Opening Hours</h4>
          <ul className="mt-3 space-y-3 text-sm">
            {SALON.hours.map((slot) => (
              <li key={slot.days} className="flex items-start gap-2">
                <FaClock className="mt-1 shrink-0" />
                <span>
                  {slot.days}
                  <br />
                  {slot.time}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-rose-900 py-4 text-center text-sm text-rose-300">
        &copy; {new Date().getFullYear()} SalonBook. All rights reserved.
      </div>
    </footer>
  );
}