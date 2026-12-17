
"use client";

import { useEffect, useState } from "react";
import {
  FaShareAlt,
  FaFacebookF,
  FaLinkedinIn,
  FaWhatsapp,
} from "react-icons/fa";
import { FaXTwitter as XIcon } from "react-icons/fa6";

type FloatingShareProps = {
  blogTitle: string;
  blogUrl?: string;
};

export default function FloatingShare({
  blogTitle,
  blogUrl,
}: FloatingShareProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isHoverDevice, setIsHoverDevice] = useState(false);
  const [shareUrl, setShareUrl] = useState("");

  useEffect(() => {
    // Detect hover-capable devices
    const mediaQuery = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    );

    const updateDevice = () => {
      setIsHoverDevice(mediaQuery.matches);
    };

    updateDevice();

    mediaQuery.addEventListener("change", updateDevice);

    // Generate share URL
    const url = blogUrl
      ? new URL(blogUrl, window.location.origin).href
      : window.location.href;

    setShareUrl(url);

    return () => {
      mediaQuery.removeEventListener("change", updateDevice);
    };
  }, [blogUrl]);

  const shareText = `${blogTitle} - Learn more: ${shareUrl}`;

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedText = encodeURIComponent(shareText);

  const socialLinks = [
    {
      name: "Facebook",
      icon: <FaFacebookF />,
      url: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      color: "bg-[#1877F2]",
    },
    {
      name: "X",
      icon: <XIcon />,
      url: `https://twitter.com/intent/tweet?text=${encodedText}`,
      color: "bg-black",
    },
    {
      name: "LinkedIn",
      icon: <FaLinkedinIn />,
      url: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      color: "bg-[#0A66C2]",
    },
    {
      name: "WhatsApp",
      icon: <FaWhatsapp />,
      url: `https://api.whatsapp.com/send?text=${encodedText}`,
      color: "bg-[#25D366]",
    },
  ];

  return (
    <div
      className="fixed bottom-25 right-7 z-50 flex flex-col items-center gap-3 cursor-pointer hidden"
      onMouseEnter={() => {
        if (isHoverDevice) setIsOpen(true);
      }}
      onMouseLeave={() => {
        if (isHoverDevice) setIsOpen(false);
      }}
    >
      {/* Social Media Icons */}
      <div
        className={`flex flex-col items-center gap-3 transition-all duration-300 ${
          isOpen
            ? "opacity-100 translate-y-0 visible"
            : "opacity-0 translate-y-3 invisible pointer-events-none"
        }`}
      >
        {socialLinks.map((social) => (
          <a
            key={social.name}
            href={social.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Share on ${social.name}`}
            title={social.name}
            className={`${social.color} w-11 h-11 rounded-full flex items-center justify-center text-white text-lg shadow-lg hover:scale-110 transition-transform duration-200`}
          >
            {social.icon}
          </a>
        ))}
      </div>

      {/* Main Share Button */}
      <button
        type="button"
        aria-label="Share blog"
        aria-expanded={isOpen}
        onClick={() => {
          if (!isHoverDevice) setIsOpen((prev) => !prev);
        }}
        className="w-14 h-14 rounded-full bg-[#800000] text-white flex items-center justify-center text-2xl shadow-xl hover:bg-[#600000] hover:scale-105 transition-all duration-300"
      >
        <FaShareAlt />
      </button>
    </div>
  );
}
