import React from "react";
import logo from "../images/logo.png";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { FaFacebookF, FaInstagram, FaTwitter, FaYoutube } from "react-icons/fa";
import { Link } from "react-router-dom";

const Footer = () => {
  const { settings, assetUrl } = useSiteSettings();
  const logoUrl = settings?.logo ? assetUrl(settings.logo) : logo;
  const footerText = settings?.staticContent?.footerText ?? "All rights reserved";
  const copyright = settings?.staticContent?.copyright ?? "@almustafa developer";
  const brandDescription =
    settings?.staticContent?.brandDescription ??
    "Your one‑stop fashion and lifestyle marketplace with curated collections, fast delivery, and secure checkout.";

  return (
    <footer className="w-full border-t border-gray-200 bg-gray-50 text-gray-700 mt-10">
      <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
        {/* Brand + description */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <img className="w-28 h-auto object-contain" src={logoUrl} alt="Brand logo" />
          </div>
          <p className="text-gray-600 leading-relaxed">{brandDescription}</p>
          <p className="text-gray-400 text-xs">{footerText}</p>
        </div>

        {/* Quick links */}
        <div className="flex flex-col gap-3">
          <h3 className="text-gray-900 font-semibold text-base">Quick Links</h3>
          <div className="grid grid-cols-2 gap-y-2 text-sm">
            <Link
              to="/shop"
              className="text-gray-600 hover:text-gray-900 transition-colors text-left"
            >
              Boys&apos; Fashion
            </Link>
            <Link
              to="/shop"
              className="text-gray-600 hover:text-gray-900 transition-colors text-left"
            >
              Men&apos;s Fashion
            </Link>
            <Link
              to="/shop"
              className="text-gray-600 hover:text-gray-900 transition-colors text-left"
            >
              Women&apos;s Fashion
            </Link>
            <Link
              to="/shop"
              className="text-gray-600 hover:text-gray-900 transition-colors text-left"
            >
              New Arrivals
            </Link>
            <Link
              to="/contact"
              className="text-gray-600 hover:text-gray-900 transition-colors text-left"
            >
              Contact Us
            </Link>
            <Link
              to="/contact"
              className="text-gray-600 hover:text-gray-900 transition-colors text-left"
            >
              Help &amp; Support
            </Link>
          </div>
        </div>

        {/* Contact + social */}
        <div className="flex flex-col gap-3">
          <h3 className="text-gray-900 font-semibold text-base">Stay Connected</h3>
          <p className="text-gray-600 text-sm">
            Follow us on social media for offers, updates and inspiration.
          </p>
          <div className="flex items-center gap-3 mt-1">
            <a
              href="#"
              className="w-9 h-9 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-600 hover:text-blue-600 hover:border-blue-600 transition-colors"
              aria-label="Facebook"
            >
              <FaFacebookF size={14} />
            </a>
            <a
              href="#"
              className="w-9 h-9 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-600 hover:text-pink-600 hover:border-pink-600 transition-colors"
              aria-label="Instagram"
            >
              <FaInstagram size={16} />
            </a>
            <a
              href="#"
              className="w-9 h-9 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-600 hover:text-sky-500 hover:border-sky-500 transition-colors"
              aria-label="Twitter"
            >
              <FaTwitter size={15} />
            </a>
            <a
              href="#"
              className="w-9 h-9 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-600 hover:text-red-600 hover:border-red-600 transition-colors"
              aria-label="YouTube"
            >
              <FaYoutube size={16} />
            </a>
          </div>
          <div className="mt-4 text-xs text-gray-500 space-y-1">
            <p>Email: support@example.com</p>
            <p>Mon – Sat: 10:00 AM – 8:00 PM</p>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="w-full border-t border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-500">
          <p>
            &copy; {new Date().getFullYear()}{" "}
            <span className="hover:text-gray-700 hover:underline cursor-pointer transition-colors">
              {copyright}
            </span>
            . All rights reserved.
          </p>
          <div className="flex gap-4">
            <button className="hover:text-gray-800 transition-colors">Privacy Policy</button>
            <button className="hover:text-gray-800 transition-colors">Terms of Use</button>
            <button className="hover:text-gray-800 transition-colors">Cookies</button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
