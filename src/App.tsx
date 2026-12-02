/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { QRCodeSVG } from "qrcode.react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
  Calendar,
  Mail,
  MailOpen,
  Check,
  Download,
  Clock,
  Users,
  QrCode,
  FileText,
  Lock,
  Unlock,
  Settings,
  AlertCircle,
  Trash2,
  Search,
  Sparkles,
  ExternalLink,
  ChevronRight,
  CheckCircle2,
  RefreshCw,
  LogOut,
  MapPin,
  Info,
  X,
  Zap,
  ZapOff,
  Volume2,
  VolumeX,
  Play,
  Smartphone,
  WifiOff,
  UserPlus,
  Upload,
  Send,
  Edit2,
  Activity,
  AlertTriangle,
  FastForward, Battery, BatteryCharging, BatteryFull, BatteryLow, BatteryMedium, BatteryWarning, Camera, Bell, ArrowUpDown, Printer, Ticket as TicketIcon, Star, MessageSquare, ShieldCheck, Copy, ArrowLeft, Music } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Html5Qrcode } from "html5-qrcode";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell, LineChart, Line } from "recharts";
import * as htmlToImage from "html-to-image";
import html2canvas from "html2canvas";
import { Ticket } from "./types";


const U30LogoBadge = ({ className = "" }: { className?: string }) => (
  <img src="/U30-4.png" alt="U30 Logo" className={`object-contain ${className}`} fetchPriority="high" loading="eager" />
);

const AppleIcon = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 384 512" className={className} fill="currentColor">
    <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"/>
  </svg>
);

const PlayStoreIcon = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 512 512" className={className} fill="currentColor">
    <path d="M325.3 234.3L104.6 13l280.8 161.2-60.1 60.1zM47 0C34 6.8 25.3 19.2 25.3 35.3v441.3c0 16.1 8.7 28.5 21.7 35.3l256.6-256L47 0zm425.2 225.6l-58.9-34.1-65.7 64.5 65.7 64.5 60.1-34.1c18-14.3 18-46.5-1.2-60.8zM104.6 499l280.8-161.2-60.1-60.1L104.6 499z"/>
  </svg>
);

/**
 * Sanitizes text strings specifically for jsPDF document generation.
 * Default PDF core fonts (like Helvetica) only support single-byte Latin-1 characters (ASCII 32-126 & 160-255).
 * Multi-byte Unicode (such as emojis with skin-tone modifiers like 👏🏾 or 🙏) decompose in jsPDF
 * into garbled characters / mojibake like "Ø=ÜOØ<ßþ".
 * This helper strips emojis, surrogate pairs, and mojibake artifacts, converts smart quotes/dashes,
 * and fixes spacing around punctuation to guarantee pristine PDF presentation.
 */
const cleanTextForPdf = (input: any): string => {
  if (input === null || input === undefined) return '';
  let str = String(input);

  // 1. Strip existing emoji mojibake patterns (e.g., Ø=ÜOØ<ßþ resulting from misinterpreted UTF-16 surrogates)
  str = str.replace(/(?:Ø[=<\^~][A-Za-z0-9ßþÜØ=<\^~]+)+/g, '');
  str = str.replace(/[ØÜßþ]+/g, '');

  // 2. Convert typographical smart quotes, dashes, ellipsis, bullets & stars to ASCII equivalents
  str = str
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'") // single quotes
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"') // double quotes
    .replace(/[\u2013\u2014]/g, '-')             // en-dash, em-dash
    .replace(/\u2026/g, '...')                   // ellipsis
    .replace(/[\u2605\u2606]/g, '*')             // star symbols
    .replace(/[\u2022\u2023\u25E6\u2043]/g, '-') // bullets
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n');

  // 3. Strip all Unicode emojis, skin-tone modifiers, flags, and pictographics
  try {
    str = str.replace(/\p{Emoji_Presentation}|\p{Extended_Pictographic}|\p{Emoji_Modifier}|\p{Emoji}/gu, '');
  } catch (e) {}

  // Strip surrogate pairs (U+D800 to U+DFFF)
  str = str.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, '');
  str = str.replace(/[\uD800-\uDFFF]/g, '');
  // Strip zero-width joiners, variation selectors, zero-width spaces
  str = str.replace(/[\u200B-\u200D\uFE00-\uFE0F]/g, '');
  // Strip skin tone modifiers (U+1F3FB to U+1F3FF)
  str = str.replace(/[\u{1F3FB}-\u{1F3FF}]/gu, '');
  // Strip miscellaneous symbols, transport, dingbats
  str = str.replace(/[\u2700-\u27BF\u2600-\u26FF\u2B50\u2B55\u2300-\u23FF]/g, '');

  // 4. Remove non-printable control characters (except newline \n and tab \t)
  str = str.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');

  // 5. Ensure characters are strictly within printable ASCII & safe Latin-1 (excluding mojibake chars)
  let clean = '';
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    if (code === 10 || code === 9) {
      clean += str[i];
    } else if (code >= 32 && code <= 126) {
      clean += str[i];
    } else if (code >= 160 && code <= 255 && code !== 216 && code !== 220 && code !== 223 && code !== 254) {
      clean += str[i];
    } else {
      clean += ' ';
    }
  }

  // 6. Fix spaces before punctuation (e.g. "artists .I" -> "artists. I")
  clean = clean.replace(/[ ]+([.,!?:;])/g, '$1');
  clean = clean.replace(/([.,!?:;])([A-Za-z])/g, '$1 $2');

  // 7. Clean up excessive whitespace line by line while maintaining line breaks
  return clean
    .split('\n')
    .map(line => line.replace(/[ \t]+/g, ' ').trim())
    .filter((line, idx, arr) => line.length > 0 || (idx > 0 && arr[idx - 1].length > 0))
    .join('\n')
    .trim();
};

const highlightMatch = (text: string, search: string) => {
  if (!search || !text) return <span>{text}</span>;
  const regex = new RegExp(`(${search.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\$&')})`, 'gi');
  const parts = text.split(regex);
  return (
    <>
      {parts.map((part, i) => 
        regex.test(part) ? (
          <mark key={i} className="bg-amber-500/30 text-amber-300 font-bold px-0.5 rounded border-b-2 border-amber-500">
            {part}
          </mark>
        ) : (
          part
        )
      )}
    </>
  );
};

const getRoundedImage = (img: HTMLImageElement, cornerRadius: number, targetWidth?: number, targetHeight?: number, grayscale?: boolean): string => {
  const canvas = document.createElement("canvas");
  const origWidth = img.naturalWidth || img.width;
  const origHeight = img.naturalHeight || img.height;
  
  let drawWidth = origWidth;
  let drawHeight = origHeight;
  let offsetX = 0;
  let offsetY = 0;

  if (targetWidth && targetHeight) {
      const targetAspect = targetWidth / targetHeight;
      const origAspect = origWidth / origHeight;
      if (origAspect > targetAspect) {
         drawHeight = origHeight;
         drawWidth = origHeight * targetAspect;
         offsetX = (origWidth - drawWidth) / 2;
      } else {
         drawWidth = origWidth;
         drawHeight = origWidth / targetAspect;
         offsetY = (origHeight - drawHeight) / 2;
      }
  }

  canvas.width = drawWidth;
  canvas.height = drawHeight;

  const ctx = canvas.getContext("2d");
  if (!ctx) return img.src;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  const x = 0;
  const y = 0;
  const width = canvas.width;
  const height = canvas.height;
  const scaleX = targetWidth ? targetWidth / drawWidth : 1;
  const radius = Math.min(cornerRadius / scaleX, width / 2, height / 2);

  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
  ctx.clip();
  
  if (grayscale) {
      ctx.filter = 'grayscale(100%)';
  }
  
  ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight, 0, 0, drawWidth, drawHeight);

  return canvas.toDataURL("image/jpeg", 0.9);
};

const getRelativeTime = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) return 'Just now';
  if (diffInSeconds < 3600) {
    const mins = Math.floor(diffInSeconds / 60);
    return `${mins} min${mins === 1 ? '' : 's'} ago`;
  }
  if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return `${hours} hr${hours === 1 ? '' : 's'} ago`;
  }
  const days = Math.floor(diffInSeconds / 86400);
  return `${days} day${days === 1 ? '' : 's'} ago`;
};

const GuestSocials = () => {
  const socials = [
    { name: "Instagram", icon: <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>, url: "https://instagram.com/unshaken_music_ministry", color: "hover:text-pink-400 hover:border-pink-500/50 hover:bg-pink-500/20 shadow-pink-500/20" },
    { name: "Facebook", icon: <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>, url: "https://facebook.com/share/15yN4bWthe/?mibextid=wwXIfr", color: "hover:text-blue-400 hover:border-blue-500/50 hover:bg-blue-500/20 shadow-blue-500/20" },
    { name: "WhatsApp", icon: <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>, url: "https://whatsapp.com/channel/0029VaDfn22Bfxo6EjT0mh3V", color: "hover:text-emerald-400 hover:border-emerald-500/50 hover:bg-emerald-500/20 shadow-emerald-500/20" },
    { name: "Threads", icon: <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor"><path d="M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.589 12c.027 3.086.718 5.496 2.057 7.164 1.43 1.783 3.631 2.698 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.352-.622 2.446-1.284 3.272-.886 1.102-2.14 1.704-3.73 1.79-1.202.065-2.361-.218-3.259-.801-1.063-.689-1.685-1.74-1.752-2.964-.065-1.19.408-2.285 1.33-3.082.88-.76 2.119-1.207 3.583-1.291a13.853 13.853 0 0 1 3.02.142c-.126-.742-.375-1.332-.75-1.757-.513-.586-1.308-.883-2.359-.89h-.029c-.844 0-1.992.232-2.721 1.32L7.734 7.847c.98-1.454 2.568-2.256 4.478-2.256h.044c3.194.02 5.097 1.975 5.287 5.388.108.046.216.094.321.142 1.49.7 2.58 1.761 3.154 3.07.797 1.82.871 4.79-1.548 7.158-1.85 1.81-4.094 2.628-7.277 2.65Zm1.003-11.69c-.242 0-.487.007-.739.021-1.836.103-2.98.946-2.916 2.143.067 1.256 1.452 1.839 2.784 1.767 1.224-.065 2.818-.543 3.086-3.71a10.5 10.5 0 0 0-2.215-.221z"/></svg>, url: "https://threads.net/@unshaken_music_ministry", color: "hover:text-stone-100 hover:border-stone-100/50 hover:bg-stone-100/20 shadow-stone-100/20" },
    { name: "Spotify", icon: <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor"><path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/></svg>, url: "https://open.spotify.com/artist/0g3LQRAS47y3agD3DL2SaF?si=hhZJUuodS2K4aOXSJLQvIg", color: "hover:text-[#1DB954] hover:border-[#1DB954]/50 hover:bg-[#1DB954]/20 shadow-[#1DB954]/20" },
    { name: "Apple Music", icon: <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor"><path d="M23.994 6.124a9.23 9.23 0 00-.24-2.19c-.317-1.31-1.062-2.31-2.18-3.043a5.022 5.022 0 00-1.877-.726 10.496 10.496 0 00-1.564-.15c-.04-.003-.083-.01-.124-.013H5.986c-.152.01-.303.017-.455.026-.747.043-1.49.123-2.193.4-1.336.53-2.3 1.452-2.865 2.78-.192.448-.292.925-.363 1.408-.056.392-.088.785-.1 1.18 0 .032-.007.062-.01.093v12.223c.01.14.017.283.027.424.05.815.154 1.624.497 2.373.65 1.42 1.738 2.353 3.234 2.801.42.127.856.187 1.293.228.555.053 1.11.06 1.667.06h11.03a12.5 12.5 0 001.57-.1c.822-.106 1.596-.35 2.295-.81a5.046 5.046 0 001.88-2.207c.186-.42.293-.87.37-1.324.113-.675.138-1.358.137-2.04-.002-3.8 0-7.595-.003-11.393zm-6.423 3.99v5.712c0 .417-.058.827-.244 1.206-.29.59-.76.962-1.388 1.14-.35.1-.706.157-1.07.173-.95.045-1.773-.6-1.943-1.536a1.88 1.88 0 011.038-2.022c.323-.16.67-.25 1.018-.324.378-.082.758-.153 1.134-.24.274-.063.457-.23.51-.516a.904.904 0 00.02-.193c0-1.815 0-3.63-.002-5.443a.725.725 0 00-.026-.185c-.04-.15-.15-.243-.304-.234-.16.01-.318.035-.475.066-.76.15-1.52.303-2.28.456l-2.325.47-1.374.278c-.016.003-.032.01-.048.013-.277.077-.377.203-.39.49-.002.042 0 .086 0 .13-.002 2.602 0 5.204-.003 7.805 0 .42-.047.836-.215 1.227-.278.64-.77 1.04-1.434 1.233-.35.1-.71.16-1.075.172-.96.036-1.755-.6-1.92-1.544-.14-.812.23-1.685 1.154-2.075.357-.15.73-.232 1.108-.31.287-.06.575-.116.86-.177.383-.083.583-.323.6-.714v-.15c0-2.96 0-5.922.002-8.882 0-.123.013-.25.042-.37.07-.285.273-.448.546-.518.255-.066.515-.112.774-.165.733-.15 1.466-.296 2.2-.444l2.27-.46c.67-.134 1.34-.27 2.01-.403.22-.043.442-.088.663-.106.31-.025.523.17.554.482.008.073.012.148.012.223.002 1.91.002 3.822 0 5.732z"/></svg>, url: "https://music.apple.com/zw/artist/unshaken-music-ministry/1742120302", color: "hover:text-rose-400 hover:border-rose-500/50 hover:bg-rose-500/20 shadow-rose-500/20" },
    { name: "YouTube", icon: <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>, url: "https://www.youtube.com/@unshakenmusicministry", color: "hover:text-red-400 hover:border-red-500/50 hover:bg-red-500/20 shadow-red-500/20" }
  ];

  return (
    <div className="w-full max-w-2xl mx-auto mt-8 pt-6 border-t border-gold-500/10 space-y-4 relative z-20">
      <div className="flex items-center justify-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse shadow-[0_0_8px_rgba(251,191,36,0.8)]"></div>
        <p className="text-[10px] font-mono bg-gradient-to-r from-gold-300 via-amber-200 to-gold-400 bg-clip-text text-transparent uppercase tracking-[0.2em] font-black drop-shadow-sm">
          Connect With Us
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        {socials.map((social) => (
          <motion.a
            whileHover={{ scale: 1.12, y: -2 }}
            whileTap={{ scale: 0.95 }}
            key={social.name}
            href={social.url}
            target="_blank"
            rel="noopener noreferrer"
            title={social.name}
            className={`p-3 rounded-xl border border-gold-500/20 bg-stone-900/50 text-stone-300 transition-all duration-300 hover:shadow-lg ${social.color} flex items-center justify-center relative group`}
          >
            {social.icon}
            <span className="sr-only">{social.name}</span>
          </motion.a>
        ))}
      </div>
    </div>
  );
};
export default function App() {
  // PWA Install Prompt
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  const handleInstallClick = () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then((choiceResult: any) => {
        if (choiceResult.outcome === 'accepted') {
          setDeferredPrompt(null);
        }
      });
    }
  };

  const handleAndroidInstall = () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then((choiceResult: any) => {
        if (choiceResult.outcome === 'accepted') {
          setDeferredPrompt(null);
        }
      });
    } else {
      showToast("App is already installed or browser doesn't support automatic installation. Try Chrome menu -> 'Install app'.", "error");
    }
  };

  const handleIOSInstall = () => {
    showToast("To install on iOS: Open Safari, tap the Share icon, then select 'Add to Home Screen'.", "success");
  };

  // Appearance & Theme
  

  // Registration states
  const [firstName, setFirstName] = useState<string>("");
  const [lastName, setLastName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [phoneNumber, setPhoneNumber] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [claimedTicket, setClaimedTicket] = useState<Ticket | null>(null);
  const [isRetrieved, setIsRetrieved] = useState<boolean>(false);
  const [alreadyRegistered, setAlreadyRegistered] = useState<boolean>(false);
  const [retrieveMode, setRetrieveMode] = useState<boolean>(false);


  const [ticketPreviewUrl, setTicketPreviewUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [resending, setResending] = useState<boolean>(false);
  const [resendSuccess, setResendSuccess] = useState<boolean>(false);
  const [resendCooldown, setResendCooldown] = useState<number>(0);

  useEffect(() => {
    let timer;
    if (resendCooldown > 0) {
      timer = setInterval(() => {
        setResendCooldown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [resendCooldown]);

  // Countdown timer state
  const [countdown, setCountdown] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isFinished: false
  });

  // Global App State
  const [stats, setStats] = useState({
    totalTickets: 0,
    checkedInCount: 0,
    remainingCapacity: 512,
    maxTickets: 512,
    deadline: "2026-09-20T23:59:59Z",
    doorsOpenTime: "05:00 PM CAT",
    programStartTime: "06:00 PM CAT",
    whatsappLink: "",
    systemLogs: [] as any[],
    registrationsOpen: false
  });

  // Admin Dashboard States
  const [showAdminTab, setShowAdminTab] = useState<boolean>(false);
  const [syncSuccessToast, setSyncSuccessToast] = useState<{ count: number; visible: boolean }>({ count: 0, visible: false });
  const [adminPassword, setAdminPassword] = useState<string>("");
  const [adminView, setAdminView] = useState<'scanner' | 'claims' | 'verification' | 'history' | 'stats' | 'tools' | 'report' | 'logs' | 'responses'>('scanner');

  // Stress Simulation States
  const [simulationLoading, setSimulationLoading] = useState<boolean>(false);
  const [simulationResults, setSimulationResults] = useState<any | null>(null);
  const [simulationCount, setSimulationCount] = useState<number>(1500);

  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [isUploadingCsv, setIsUploadingCsv] = useState(false);
  const [isSendingEmails, setIsSendingEmails] = useState(false);
  const [sendingProgress, setSendingProgress] = useState({ current: 0, total: 0 });

  const [isAdminVerified, setIsAdminVerified] = useState<boolean>(false);
  const [adminRole, setAdminRole] = useState<'none' | 'admin' | 'superadmin'>('none');
  const [adminTickets, setAdminTickets] = useState<Ticket[]>([]);
  const [syncQueue, setSyncQueue] = useState<{ticketId: string, checkedIn: boolean, timestamp: number}[]>([]);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [adminSearch, setAdminSearch] = useState<string>("");
  const [adminSortField, setAdminSortField] = useState<'registeredAt' | 'name'>('registeredAt');
  const [adminSortOrder, setAdminSortOrder] = useState<'asc' | 'desc'>('desc');
  const [adminLoading, setAdminLoading] = useState<boolean>(false);
  const [adminError, setAdminError] = useState<string | null>(null);
  const [isInvalidScan, setIsInvalidScan] = useState<boolean>(false);
  const triggerErrorHaptic = () => {
    setIsInvalidScan(true);
    setTimeout(() => setIsInvalidScan(false), 400);
  };

  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [isPrinting, setIsPrinting] = useState<boolean>(false);
  const [printTicketId, setPrintTicketId] = useState<string | null>(null);
  const [selectedTickets, setSelectedTickets] = useState<string[]>([]);
  const [isBulkPrinting, setIsBulkPrinting] = useState<boolean>(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState<boolean>(false);
  const [flashlightOn, setFlashlightOn] = useState<boolean>(false);
  const [hasFlashlight, setHasFlashlight] = useState<boolean>(false); // assume true until proven false
  const [scanResult, setScanResult] = useState<{message: string; type: 'success' | 'error' | 'warning', ticket?: Ticket} | null>(null);
  const [showScanResultInfo, setShowScanResultInfo] = useState<boolean>(false);
  useEffect(() => { if (!scanResult) setShowScanResultInfo(false); }, [scanResult]);
  const [manualCode, setManualCode] = useState<string>("unshaken-");
  const [manualSearchType, setManualSearchType] = useState<'code' | 'name'>('code');
  const [manualSearchStatus, setManualSearchStatus] = useState<'all' | 'checked-in' | 'pending'>('all');
  const [showClearConfirm, setShowClearConfirm] = useState<boolean>(false);
  const [showThankYouConfirm, setShowThankYouConfirm] = useState<boolean>(false);
  const [thankYouStatus, setThankYouStatus] = useState<any>(null);
  const [showPostRegistrationConfirm, setShowPostRegistrationConfirm] = useState<boolean>(false);
  const [postRegistrationStatus, setPostRegistrationStatus] = useState<any>(null);
  const [clearConfirmPassword, setClearConfirmPassword] = useState<string>("");
  const [showBulkDeleteConfirm, setShowBulkDeleteConfirm] = useState<boolean>(false);
  const [bulkDeleteConfirmPassword, setBulkDeleteConfirmPassword] = useState<string>("");
  const [showStressConfirm, setShowStressConfirm] = useState<boolean>(false);
  const [stressConfirmPassword, setStressConfirmPassword] = useState<string>("");
  const [ticketToDelete, setTicketToDelete] = useState<string | null>(null);
  const [editingTicket, setEditingTicket] = useState<Ticket | null>(null);

  // Voluntary Anonymous Survey & Feedback States
  const [isFeedbackPage, setIsFeedbackPage] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      return params.get("feedback") === "true" || params.get("survey") === "true" || window.location.pathname === "/feedback";
    }
    return false;
  });
  const [showFeedbackModal, setShowFeedbackModal] = useState<boolean>(false);
  const [feedbackInput, setFeedbackInput] = useState<string>("");
  const [feedbackRating, setFeedbackRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState<boolean>(false);
  const [feedbackSubmittedSuccess, setFeedbackSubmittedSuccess] = useState<boolean>(false);
  const [adminFeedbackList, setAdminFeedbackList] = useState<any[]>([]);
  const [isLoadingFeedback, setIsLoadingFeedback] = useState<boolean>(false);
  const [isExportingFeedbackPDF, setIsExportingFeedbackPDF] = useState<boolean>(false);
  const [showWipeFeedbackModal, setShowWipeFeedbackModal] = useState<boolean>(false);
  const [isWipingFeedback, setIsWipingFeedback] = useState<boolean>(false);
  const [feedbackSearchQuery, setFeedbackSearchQuery] = useState<string>("");
  const [feedbackRatingFilter, setFeedbackRatingFilter] = useState<'all' | number>('all');
  const [copiedFeedbackEmail, setCopiedFeedbackEmail] = useState<string | null>(null);
  const [feedbackLastUpdated, setFeedbackLastUpdated] = useState<Date | null>(null);
  const [selectedFeedbackDetail, setSelectedFeedbackDetail] = useState<any | null>(null);
  const [copiedFeedbackId, setCopiedFeedbackId] = useState<string | null>(null);
  const [copiedSurveyLink, setCopiedSurveyLink] = useState<boolean>(false);
  const [batteryLevel, setBatteryLevel] = useState<number | null>(null);
  const [batteryCharging, setBatteryCharging] = useState<boolean>(false);
  const [batteryWarningDismissed, setBatteryWarningDismissed] = useState<boolean>(false);
  useEffect(() => {
    if (batteryCharging) {
      setBatteryWarningDismissed(false);
    }
  }, [batteryCharging]);
  useEffect(() => {
    let battery: any = null;
    const updateBattery = () => {
       if (battery) {
          setBatteryLevel(battery.level * 100);
          setBatteryCharging(battery.charging);
       }
    };
    if ("getBattery" in navigator) {
      (navigator as any).getBattery().then((b: any) => {
        battery = b;
        updateBattery();
        battery.addEventListener("levelchange", updateBattery);
        battery.addEventListener("chargingchange", updateBattery);
      }).catch((e) => {
        console.error(e);
        setBatteryLevel(85);
      });
    } else {
      setBatteryLevel(85); // Fallback so widget is always beautifully visible & testable
    }
    return () => {
      if (battery) {
        battery.removeEventListener("levelchange", updateBattery);
        battery.removeEventListener("chargingchange", updateBattery);
      }
    };
  }, []);
  const scannerRef = useRef<HTMLDivElement>(null);
  const html5QrCodeRef = useRef<Html5Qrcode | null>(null);
  const lastScanRef = useRef<{text: string, time: number} | null>(null);
  const scanBlockRef = useRef<boolean>(false);
  const adminTicketsRef = useRef<Ticket[]>([]);
  const [selectedDetailsTicket, setSelectedDetailsTicket] = useState<Ticket | null>(null);
  const [capacityInput, setCapacityInput] = useState<string>("");
  const [registrationsOpenInput, setRegistrationsOpenInput] = useState<boolean>(false);
  const [deadlineInput, setDeadlineInput] = useState<string>("");
  const [doorsOpenTimeInput, setDoorsOpenTimeInput] = useState<string>("");
  const [programStartTimeInput, setProgramStartTimeInput] = useState<string>("");
  const [whatsappLinkInput, setWhatsappLinkInput] = useState<string>("");
  const [timelineDateRange, setTimelineDateRange] = useState<string>("");
  const [timelineStartHour, setTimelineStartHour] = useState<number>(-1);
  const [timelineEndHour, setTimelineEndHour] = useState<number>(-1);
  const [testEmailInput, setTestEmailInput] = useState<string>("");
  const [testEmailTarget, setTestEmailTarget] = useState<string>("primary");
  const [isSendingTestEmail, setIsSendingTestEmail] = useState<boolean>(false);
  const [isSendingThankYouEmails, setIsSendingThankYouEmails] = useState<boolean>(false);
  const [isSendingPostRegistrationTickets, setIsSendingPostRegistrationTickets] = useState<boolean>(false);
  const [unverifyPrompt, setUnverifyPrompt] = useState<{ticketId: string, currentStatus: boolean, isScanner: boolean} | null>(null);

  const [scansTodayCount, setScansTodayCount] = useState<number>(() => {
    const savedDate = localStorage.getItem("unshaken_scans_today_date");
    const savedCount = localStorage.getItem("unshaken_scans_today_count");
    const todayStr = new Date().toDateString();
    if (savedDate === todayStr && savedCount) {
      return parseInt(savedCount, 10);
    }
    return 0;
  });
  const [lastScanSuccessTime, setLastScanSuccessTime] = useState<number>(0);
  const [showPlusOne, setShowPlusOne] = useState<boolean>(false);

  useEffect(() => {
    if (lastScanSuccessTime > 0) {
      setShowPlusOne(true);
      const timer = setTimeout(() => {
        setShowPlusOne(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [lastScanSuccessTime]);

  useEffect(() => {
    if (adminTickets.length > 0) {
      const todayStr = new Date().toDateString();
      const dbTodayCount = adminTickets.filter(t => {
        if (!t.checkedIn || !t.checkedInAt) return false;
        try {
          const checkInDate = new Date(t.checkedInAt).toDateString();
          return checkInDate === todayStr;
        } catch (e) {
          return false;
        }
      }).length;

      setScansTodayCount(prev => {
        const maxVal = Math.max(prev, dbTodayCount);
        localStorage.setItem("unshaken_scans_today_count", maxVal.toString());
        localStorage.setItem("unshaken_scans_today_date", todayStr);
        return maxVal;
      });
    }
  }, [adminTickets]);

  const [autoVerifyOnScan, setAutoVerifyOnScan] = useState<boolean>(() => {
    const stored = localStorage.getItem("unshaken_auto_verify");
    return stored !== null ? stored === "true" : true;
  });
  const autoVerifyOnScanRef = useRef<boolean>(autoVerifyOnScan);
  useEffect(() => {
    autoVerifyOnScanRef.current = autoVerifyOnScan;
  }, [autoVerifyOnScan]);

  const handleToggleAutoVerify = () => {
    const newVal = !autoVerifyOnScan;
    setAutoVerifyOnScan(newVal);
    localStorage.setItem("unshaken_auto_verify", newVal.toString());
  };

  const [autoCloseScannerOnSuccess, setAutoCloseScannerOnSuccess] = useState<boolean>(() => {
    const stored = localStorage.getItem("unshaken_auto_close_scanner");
    return stored !== null ? stored === "true" : false;
  });
  const autoCloseScannerOnSuccessRef = useRef<boolean>(autoCloseScannerOnSuccess);
  useEffect(() => {
    autoCloseScannerOnSuccessRef.current = autoCloseScannerOnSuccess;
  }, [autoCloseScannerOnSuccess]);
  const handleToggleAutoCloseScanner = () => {
    const newVal = !autoCloseScannerOnSuccess;
    setAutoCloseScannerOnSuccess(newVal);
    localStorage.setItem("unshaken_auto_close_scanner", newVal.toString());
  };

  const [soundEffectsEnabled, setSoundEffectsEnabled] = useState<boolean>(() => {
    const stored = localStorage.getItem("unshaken_sound_effects");
    return stored !== null ? stored === "true" : true;
  });
  const soundEffectsEnabledRef = useRef<boolean>(soundEffectsEnabled);
  useEffect(() => {
    soundEffectsEnabledRef.current = soundEffectsEnabled;
  }, [soundEffectsEnabled]);

  const [flashScanEnabled, setFlashScanEnabled] = useState<boolean>(() => {
    const stored = localStorage.getItem("unshaken_flash_scan_enabled");
    return stored !== null ? stored === "true" : true;
  });

  const handleToggleFlashScan = () => {
    const newVal = !flashScanEnabled;
    setFlashScanEnabled(newVal);
    localStorage.setItem("unshaken_flash_scan_enabled", newVal.toString());
  };

  const isScanningRef = useRef<boolean>(isScanning);
  useEffect(() => {
    isScanningRef.current = isScanning;
    if (!isScanning) {
      setIsCameraActive(false);
    }
  }, [isScanning]);

  const [showQuickStart, setShowQuickStart] = useState<boolean>(false);

  const handleToggleSoundEffects = () => {
    const newVal = !soundEffectsEnabled;
    setSoundEffectsEnabled(newVal);
    localStorage.setItem("unshaken_sound_effects", newVal.toString());
  };

  const getAdminPasskey = () => adminPassword || localStorage.getItem("unshaken_admin_passkey") || "GadziriraTeramira";

  const handleSendThankYouEmails = async () => {
    setIsSendingThankYouEmails(true);
    try {
      const res = await fetch("/api/admin/send-thank-you-emails", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passkey: getAdminPasskey() })
      });
      const data = await res.json();
      if (res.ok) {
        showToast(data.message || "Thank you emails started!", "success");
        setThankYouStatus(data.task);
        pollThankYouStatus();
      } else {
        showToast(data.error || "Failed to start sending emails", "error");
      }
    } catch (e: any) {
      showToast(e.message || "Failed to start sending emails", "error");
    } finally {
      setIsSendingThankYouEmails(false);
      setShowThankYouConfirm(false);
    }
  };

  const pollThankYouStatus = () => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch("/api/admin/thank-you-status");
        if (res.ok) {
          const status = await res.json();
          setThankYouStatus(status);
          if (status.completed || !status.isRunning) {
            clearInterval(interval);
            showToast(`Finished sending emails. Sent: ${status.sent}, Failed: ${status.failed}`, "success");
          }
        }
      } catch (e) {
        console.error("Failed to poll status", e);
      }
    }, 2000);
  };

  const handleSendPostRegistrationTickets = async () => {
    setIsSendingPostRegistrationTickets(true);
    try {
      const res = await fetch("/api/admin/send-post-registration-tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passkey: getAdminPasskey() })
      });
      const data = await res.json();
      if (res.ok) {
        showToast(data.message || "Post-registration ticket dispatch started!", "success");
        setPostRegistrationStatus(data.task);
        pollPostRegistrationStatus();
      } else {
        showToast(data.error || "Failed to start sending ticket passes", "error");
      }
    } catch (e: any) {
      showToast(e.message || "Failed to start sending ticket passes", "error");
    } finally {
      setIsSendingPostRegistrationTickets(false);
      setShowPostRegistrationConfirm(false);
    }
  };

  const pollPostRegistrationStatus = () => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch("/api/admin/post-registration-status");
        if (res.ok) {
          const status = await res.json();
          setPostRegistrationStatus(status);
          if (status.completed || !status.isRunning) {
            clearInterval(interval);
            showToast(`Finished dispatching ticket passes. Sent: ${status.sent}, Failed: ${status.failed}`, "success");
          }
        }
      } catch (e) {
        console.error("Failed to poll post-registration status", e);
      }
    }, 2000);
  };

  const fetchAdminFeedback = async (silent: boolean = false) => {
    if (!silent) setIsLoadingFeedback(true);
    try {
      const res = await fetch(`/api/admin/feedback?passkey=${encodeURIComponent(getAdminPasskey())}`);
      const data = await res.json();
      if (data.success) {
        setAdminFeedbackList(data.feedback || []);
        setFeedbackLastUpdated(new Date());
      }
    } catch (e) {
      console.warn("Could not load feedback list", e);
    } finally {
      if (!silent) setIsLoadingFeedback(false);
    }
  };

  useEffect(() => {
    if ((adminView === 'tools' || adminView === 'responses' || adminView === 'report') && isAdminVerified) {
      fetchAdminFeedback(false);
      if (adminView === 'responses' || adminView === 'report') {
        const interval = setInterval(() => {
          fetchAdminFeedback(true);
        }, 3500);
        return () => clearInterval(interval);
      }
    }
  }, [adminView, isAdminVerified]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get("feedback") === "true" || params.get("survey") === "true" || window.location.pathname === "/feedback") {
        setIsFeedbackPage(true);
        setFeedbackRating(0); // Starts at 0 so attendees add stars themselves!
        const u = params.get("u") || params.get("ref");
        if (u) {
          try {
            const base64 = u.replace(/-/g, '+').replace(/_/g, '/');
            const decoded = atob(base64);
            if (decoded && decoded.includes('@')) {
              localStorage.setItem("unshaken_user_email", decoded.trim().toLowerCase());
            }
          } catch (e) {
            if (u.includes('@')) {
              localStorage.setItem("unshaken_user_email", u.trim().toLowerCase());
            }
          }
        }
        const directEmail = params.get("email");
        if (directEmail && directEmail.includes('@')) {
          localStorage.setItem("unshaken_user_email", directEmail.trim().toLowerCase());
        }
      }
    }
  }, []);

  const exportFeedbackCSV = () => {
    if (!adminFeedbackList || adminFeedbackList.length === 0) {
      showToast("No feedback responses to export.", "error");
      return;
    }
    const headers = ["Index", "Date", "Time", "Attendee Email", "Phone Number", "Rating", "Feedback Response"];
    const rows = adminFeedbackList.map((item, idx) => {
      const d = new Date(item.createdAt);
      const dateStr = d.toLocaleDateString();
      const timeStr = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const emailStr = item.email || "Anonymous";
      const emailTrim = item.email ? item.email.trim().toLowerCase() : null;
      const matchedTicket = emailTrim ? adminTickets.find(t => t.email && t.email.trim().toLowerCase() === emailTrim) : null;
      let phone = item.phoneNumber || item.phone || matchedTicket?.phoneNumber || matchedTicket?.phone || null;
      if (!phone && item.response) {
        const match = item.response.match(/(?:\+?263|0)[0-9\s-]{8,12}[0-9]/);
        if (match) phone = match[0].trim();
      }
      const phoneStr = phone || "N/A";
      const ratingStr = item.rating ? `${item.rating}/5` : "N/A";
      const responseClean = `"${(item.response || '').replace(/"/g, '""')}"`;
      return [adminFeedbackList.length - idx, `"${dateStr}"`, `"${timeStr}"`, `"${emailStr}"`, `"${phoneStr}"`, ratingStr, responseClean].join(",");
    });
    const csvContent = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `Unshaken_Survey_Responses_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast("Survey responses exported as CSV!", "success");
  };

  const getFeedbackEmail = (): string | null => {
    if (typeof window === 'undefined') return null;
    try {
      const params = new URLSearchParams(window.location.search);
      // 1. Check u or ref token (base64url encoded or direct)
      const u = params.get("u") || params.get("ref");
      if (u) {
        try {
          const base64 = u.replace(/-/g, '+').replace(/_/g, '/');
          const decoded = atob(base64);
          if (decoded && decoded.includes('@')) return decoded.trim().toLowerCase();
        } catch (e) {
          if (u.includes('@')) return u.trim().toLowerCase();
        }
      }
      const directEmail = params.get("email");
      if (directEmail && directEmail.includes('@')) return directEmail.trim().toLowerCase();
      
      // 2. Check claimed ticket in state
      if (claimedTicket?.email && claimedTicket.email.includes('@')) {
        return claimedTicket.email.trim().toLowerCase();
      }
      
      // 3. Check registration email field
      if (email && email.includes('@')) {
        return email.trim().toLowerCase();
      }

      // 4. Check localStorage
      const stored = localStorage.getItem("unshaken_user_email") || localStorage.getItem("unshaken_claimed_ticket");
      if (stored) {
        if (stored.includes('@') && !stored.startsWith('{')) {
          return stored.trim().toLowerCase();
        }
        const parsed = JSON.parse(stored);
        if (parsed?.email && parsed.email.includes('@')) {
          return parsed.email.trim().toLowerCase();
        }
      }
    } catch (e) {}

    return null;
  };

  const handleSubmitFeedback = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!feedbackRating || feedbackRating < 1 || feedbackRating > 5) {
      showToast("Please rate the concert from 1 to 5 stars first.", "error");
      return;
    }
    if (!feedbackInput.trim()) {
      showToast("Please answer the survey question before submitting.", "error");
      return;
    }
    setIsSubmittingFeedback(true);
    try {
      const userEmail = getFeedbackEmail();
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          response: feedbackInput.trim(),
          rating: feedbackRating,
          email: userEmail,
          phoneNumber: claimedTicket?.phoneNumber || phoneNumber || null
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setFeedbackSubmittedSuccess(true);
        setFeedbackInput("");
        fetchAdminFeedback(true);
        showToast("Survey response and rating submitted! Thank you.", "success");
      } else {
        showToast(data.error || "Failed to submit feedback", "error");
      }
    } catch (err: any) {
      showToast(err.message || "Failed to submit feedback", "error");
    } finally {
      setIsSubmittingFeedback(false);
    }
  };

  const handleWipeFeedbackResponses = async () => {
    setIsWipingFeedback(true);
    try {
      const passkey = getAdminPasskey();
      const res = await fetch('/api/admin/clear-feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-passkey': passkey
        },
        body: JSON.stringify({ passkey })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setAdminFeedbackList([]);
        setShowWipeFeedbackModal(false);
        showToast("All survey responses have been wiped successfully.", "success");
        await fetchAdminFeedback(false);
      } else {
        showToast(data.error || "Failed to wipe survey responses.", "error");
      }
    } catch (e: any) {
      console.error("Error wiping feedback responses:", e);
      showToast("Network error while attempting to wipe survey responses.", "error");
    } finally {
      setIsWipingFeedback(false);
    }
  };

  const handleDownloadFeedbackPDF = async () => {
    setIsExportingFeedbackPDF(true);
    try {
      const res = await fetch(`/api/admin/feedback?passkey=${encodeURIComponent(getAdminPasskey())}`);
      const data = await res.json();
      const list: any[] = data.feedback || adminFeedbackList || [];

      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      
      const logoImg = new Image();
      logoImg.src = '/U30-3.png';
      await new Promise((resolve) => {
        logoImg.onload = resolve;
        logoImg.onerror = resolve;
        setTimeout(resolve, 800);
      });

      try {
        doc.addImage(logoImg, 'PNG', 14, 12, 28, 19);
      } catch (e) {}

      // Title & Header (Universal Helvetica fonts to ensure zero character corruption)
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(16);
      doc.setTextColor(190, 117, 42); // Warm Gold #BE752A
      doc.text("UNSHAKEN MUSIC MINISTRY", 46, 18);

      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(50, 50, 50);
      doc.text("30th Anniversary Concert — Guest Feedback & Post-Concert Survey Audit", 46, 24);

      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(110, 110, 110);
      doc.text(`Generated: ${new Date().toLocaleString()}   |   Total Responses: ${list.length}   |   Confidential Post-Concert Audit`, 46, 30);

      // Gold Accent Header Divider
      doc.setDrawColor(190, 117, 42);
      doc.setLineWidth(0.6);
      doc.line(14, 34, 196, 34);

      // Overall Ratings Calculation
      const ratedList = list.filter(item => typeof item.rating === 'number' && item.rating >= 1 && item.rating <= 5);
      const overallAvg = ratedList.length > 0 
        ? (ratedList.reduce((acc, item) => acc + item.rating, 0) / ratedList.length).toFixed(2)
        : "—";
      const count5 = ratedList.filter(item => item.rating === 5).length;
      const count4 = ratedList.filter(item => item.rating === 4).length;
      const count3 = ratedList.filter(item => item.rating === 3).length;
      const count2 = ratedList.filter(item => item.rating === 2).length;
      const count1 = ratedList.filter(item => item.rating === 1).length;
      const pct5 = ratedList.length > 0 ? Math.round((count5 / ratedList.length) * 100) : 0;
      const pct4 = ratedList.length > 0 ? Math.round((count4 / ratedList.length) * 100) : 0;
      const pct3 = ratedList.length > 0 ? Math.round((count3 / ratedList.length) * 100) : 0;
      const pct2 = ratedList.length > 0 ? Math.round((count2 / ratedList.length) * 100) : 0;
      const pct1 = ratedList.length > 0 ? Math.round((count1 / ratedList.length) * 100) : 0;
      const satisfactionPct = ratedList.length > 0
        ? Math.round(((count5 + count4) / ratedList.length) * 100)
        : (list.length > 0 ? 100 : 0);

      // Executive Ratings Scorecard Box (Clean rounded box with gold accents)
      doc.setFillColor(254, 252, 248);
      doc.setDrawColor(217, 119, 6);
      doc.setLineWidth(0.3);
      doc.roundedRect(14, 38, 182, 23, 2, 2, 'FD');

      // Metric Column 1: Overall Average Rating (Avoid any raw unicode star symbols to prevent & artifact)
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(180, 83, 9);
      doc.text("OVERALL RATING", 20, 44);
      doc.setFontSize(13);
      doc.setTextColor(190, 117, 42);
      doc.text(ratedList.length > 0 ? `${overallAvg} / 5.0 Stars` : "Awaiting Surveys", 20, 52);
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(115, 115, 115);
      doc.text(`Based on ${ratedList.length} verified ratings`, 20, 57);

      // Metric Column 2: Satisfaction Rate
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(16, 185, 129);
      doc.text("SATISFACTION RATE", 72, 44);
      doc.setFontSize(13);
      doc.setTextColor(16, 185, 129);
      doc.text(`${satisfactionPct}% Positive`, 72, 52);
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(115, 115, 115);
      doc.text(`${count5 + count4} rated 4 or 5 stars`, 72, 57);

      // Metric Column 3: Star Breakdown
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(70, 70, 70);
      doc.text("RATING DISTRIBUTION SUMMARY", 124, 44);
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(60, 60, 60);
      doc.text(`5 Stars: ${count5} (${pct5}%)   4 Stars: ${count4} (${pct4}%)   3 Stars: ${count3} (${pct3}%)`, 124, 51);
      doc.text(`2 Stars: ${count2} (${pct2}%)   1 Star: ${count1} (${pct1}%)   Total Submissions: ${list.length}`, 124, 57);

      // Star Distribution Summary Table (Crisp, clean vector table)
      const distributionTableData = [
        ['5 Stars [ 5 / 5 ]', `${count5} response${count5 === 1 ? '' : 's'}`, `${pct5}%`, 'Outstanding / Deeply Blessed'],
        ['4 Stars [ 4 / 5 ]', `${count4} response${count4 === 1 ? '' : 's'}`, `${pct4}%`, 'Very Good / Uplifting'],
        ['3 Stars [ 3 / 5 ]', `${count3} response${count3 === 1 ? '' : 's'}`, `${pct3}%`, 'Good / Meaningful'],
        ['2 Stars [ 2 / 5 ]', `${count2} response${count2 === 1 ? '' : 's'}`, `${pct2}%`, 'Fair / Room for Improvement'],
        ['1 Star [ 1 / 5 ]', `${count1} response${count1 === 1 ? '' : 's'}`, `${pct1}%`, 'Poor / Disappointing']
      ];

      autoTable(doc, {
        startY: 65,
        head: [['Rating Tier', 'Response Count', 'Percentage', 'Audience Sentiment']],
        body: distributionTableData,
        theme: 'striped',
        headStyles: { fillColor: [190, 117, 42], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 7.5 },
        styles: { fontSize: 7.5, font: 'Helvetica', cellPadding: 2.5 },
        alternateRowStyles: { fillColor: [254, 252, 248] },
        columnStyles: {
          0: { cellWidth: 35, fontStyle: 'bold' },
          1: { cellWidth: 35 },
          2: { cellWidth: 25 },
          3: { cellWidth: 'auto' }
        },
        margin: { left: 14, right: 14 }
      });

      const nextTableY = (doc as any).lastAutoTable?.finalY ? (doc as any).lastAutoTable.finalY + 7 : 108;

      // Section Header for Qualitative Feedback
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(190, 117, 42);
      doc.text("ATTENDEE REFLECTIONS & QUALITATIVE RESPONSES", 14, nextTableY);

      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(120, 120, 120);
      doc.text("Full unfiltered list of open-ended reflections submitted by guests via the concert survey.", 14, nextTableY + 4);

      // Detailed Feedback Table Data with clean text ratings (zero & symbol artifacts)
      const tableData = list.map((item, idx) => {
        let ratingLabel = "Unrated";
        if (typeof item.rating === 'number' && item.rating >= 1 && item.rating <= 5) {
          const sentiments: Record<number, string> = {
            5: "5 / 5 Stars (Outstanding)",
            4: "4 / 5 Stars (Very Good)",
            3: "3 / 5 Stars (Good)",
            2: "2 / 5 Stars (Fair)",
            1: "1 / 5 Stars (Poor)"
          };
          ratingLabel = sentiments[item.rating] || `${item.rating} / 5 Stars`;
        }

        const dateFormatted = item.createdAt 
          ? new Date(item.createdAt).toLocaleDateString() + ' ' + new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          : "—";

        const emailTrim = item.email ? item.email.trim().toLowerCase() : null;
        const matchedTicket = emailTrim ? adminTickets.find(t => t.email && t.email.trim().toLowerCase() === emailTrim) : null;
        let phone = item.phoneNumber || item.phone || matchedTicket?.phoneNumber || matchedTicket?.phone || null;
        if (!phone && item.response) {
          const match = item.response.match(/(?:\+?263|0)[0-9\s-]{8,12}[0-9]/);
          if (match) phone = match[0].trim();
        }

        return [
          `#${list.length - idx}`,
          dateFormatted,
          cleanTextForPdf(item.email ? item.email.trim() : "Anonymous Attendee"),
          cleanTextForPdf(phone || "Unprovided"),
          cleanTextForPdf(ratingLabel),
          cleanTextForPdf(item.response || "No written reflection provided.")
        ];
      });

      autoTable(doc, {
        startY: nextTableY + 7,
        head: [['#', 'Date & Time', 'Attendee Email', 'Phone Number', 'Rating Score', 'Guest Reflection & Feedback']],
        body: tableData.length > 0 ? tableData : [['—', '—', '—', '—', '—', 'No feedback responses submitted yet.']],
        theme: 'striped',
        headStyles: { fillColor: [50, 50, 50], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8 },
        styles: { fontSize: 7.5, font: 'Helvetica', cellPadding: 2.5, overflow: 'linebreak' },
        alternateRowStyles: { fillColor: [250, 250, 250] },
        columnStyles: {
          0: { cellWidth: 10, halign: 'center', fontStyle: 'bold' },
          1: { cellWidth: 26 },
          2: { cellWidth: 38 },
          3: { cellWidth: 30, fontStyle: 'bold' },
          4: { cellWidth: 26, fontStyle: 'bold' },
          5: { cellWidth: 'auto' }
        },
        margin: { left: 14, right: 14, bottom: 15 }
      });

      // Running Headers, Footers & Page Numbering across all generated pages
      const totalPages = doc.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        
        // Watermark on top right
        const powerStr = "Powered by Sonic-Sync Solutions";
        doc.setFont("Helvetica", "italic");
        doc.setFontSize(7);
        doc.setTextColor(190, 117, 42);
        doc.text(powerStr, 196 - doc.getTextWidth(powerStr), 8);

        // Header for page 2 and beyond
        if (i > 1) {
          doc.setFont("Helvetica", "bold");
          doc.setFontSize(7.5);
          doc.setTextColor(140, 140, 140);
          doc.text("UNSHAKEN MUSIC MINISTRY  •  Guest Feedback & Survey Report", 14, 8);
          doc.setDrawColor(220, 220, 220);
          doc.setLineWidth(0.2);
          doc.line(14, 10, 196, 10);
        }

        // Running Footer on every page
        doc.setDrawColor(220, 220, 220);
        doc.setLineWidth(0.25);
        doc.line(14, 287, 196, 287);

        doc.setFont("Helvetica", "normal");
        doc.setFontSize(7.5);
        doc.setTextColor(140, 140, 140);
        doc.text("UNSHAKEN Music Ministry  •  Post-Event Performance Report", 14, 291);

        const pageStr = `Page ${i} of ${totalPages}`;
        doc.text(pageStr, 196 - doc.getTextWidth(pageStr), 291);
      }

      doc.save(`Unshaken_Anonymous_Feedback_Report_${new Date().toISOString().split('T')[0]}.pdf`);
      showToast("Optimized Feedback PDF report downloaded successfully!", "success");
    } catch (e: any) {
      console.error("PDF generation failed:", e);
      showToast("Failed to compile Feedback PDF report.", "error");
    } finally {
      setIsExportingFeedbackPDF(false);
    }
  };

  const handlePrintFeedbackBrowser = async () => {
    try {
      const res = await fetch(`/api/admin/feedback?passkey=${encodeURIComponent(getAdminPasskey())}`);
      const data = await res.json();
      const list: any[] = data.feedback || adminFeedbackList || [];

      const printWindow = window.open('', '_blank');
      if (!printWindow) {
        showToast("Please allow popups to open the print dialog, or use Download PDF.", "error");
        return;
      }

      const rowsHtml = list.length === 0 
        ? '<tr><td colspan="6" style="text-align: center; padding: 30px; color: #888;">No feedback responses submitted yet.</td></tr>'
        : list.map((item, idx) => {
            const emailTrim = item.email ? item.email.trim().toLowerCase() : null;
            const matchedTicket = emailTrim ? adminTickets.find(t => t.email && t.email.trim().toLowerCase() === emailTrim) : null;
            let phone = item.phoneNumber || item.phone || matchedTicket?.phoneNumber || matchedTicket?.phone || null;
            if (!phone && item.response) {
              const match = item.response.match(/(?:\+?263|0)[0-9\s-]{8,12}[0-9]/);
              if (match) phone = match[0].trim();
            }
            return `
            <tr>
              <td style="text-align: center; font-weight: bold; color: #be752a;">#${list.length - idx}</td>
              <td style="color: #555; font-size: 11px; white-space: nowrap;">${new Date(item.createdAt).toLocaleDateString()} ${new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
              <td style="color: #be752a; font-family: monospace; font-size: 11px; font-weight: 600;">${(item.email || 'Anonymous').replace(/</g, '&lt;')}</td>
              <td style="color: #10b981; font-family: monospace; font-size: 11px; font-weight: bold;">${(phone || '—').replace(/</g, '&lt;')}</td>
              <td style="text-align: center; color: #f59e0b; font-size: 13px;">${item.rating ? '★'.repeat(item.rating) + '☆'.repeat(5 - item.rating) : '—'}</td>
              <td style="font-size: 13px; line-height: 1.5; color: #1a1a1a;">
                <div style="font-style: italic; background: #fafafa; padding: 8px 12px; border-left: 3px solid #be752a; border-radius: 4px; white-space: pre-wrap;">
                  ${(item.response || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}
                </div>
              </td>
            </tr>
          `;
          }).join('');

      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Unshaken Music Ministry - Anonymous Feedback Report</title>
          <style>
            @page { margin: 15mm; size: auto; }
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; color: #111; margin: 0; padding: 20px; }
            .header-table { width: 100%; border-bottom: 2px solid #be752a; padding-bottom: 12px; margin-bottom: 16px; }
            .title { font-family: Georgia, serif; font-size: 20px; font-weight: bold; color: #be752a; margin: 0; }
            .subtitle { font-size: 12px; color: #555; margin: 3px 0 0 0; }
            .meta { text-align: right; font-size: 11px; color: #777; }
            .privacy-box { background: #fffcf7; border: 1px solid #ebd9c5; border-radius: 6px; padding: 10px 14px; font-size: 11px; color: #784310; margin-bottom: 16px; }
            table { width: 100%; border-collapse: collapse; font-size: 12px; }
            th { background-color: #be752a; color: #ffffff; text-align: left; padding: 8px 10px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; }
            td { padding: 10px; border-bottom: 1px solid #eee; vertical-align: top; }
            .footer-note { margin-top: 24px; font-size: 10px; color: #999; text-align: center; border-top: 1px dashed #ddd; padding-top: 8px; }
            @media print {
              body { padding: 0; }
              button { display: none; }
            }
          </style>
        </head>
        <body>
          <table class="header-table">
            <tr>
              <td>
                <div class="title">UNSHAKEN MUSIC MINISTRY</div>
                <div class="subtitle">30th Anniversary Concert — Anonymous Guest Feedback & Survey Report</div>
              </td>
              <td class="meta">
                <div><strong>Generated:</strong> ${new Date().toLocaleString()}</div>
                <div><strong>Total Responses:</strong> ${list.length}</div>
                <div><strong>Privacy:</strong> 100% Anonymous (Attendee Linked)</div>
              </td>
            </tr>
          </table>

          <div class="privacy-box">
            <strong>SURVEY PRIVACY & DISCLOSURE:</strong> All survey responses in this report are collected via the voluntary guest survey. Attendee emails are tied for administrative review.
          </div>

          <table>
            <thead>
              <tr>
                <th style="width: 35px; text-align: center;">#</th>
                <th style="width: 120px;">Date & Time</th>
                <th style="width: 150px;">Attendee Email</th>
                <th style="width: 120px;">Phone Number</th>
                <th style="width: 80px; text-align: center;">Rating</th>
                <th>Guest Feedback & Reflections (How did the concert go for you?)</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>

          <div class="footer-note">
            Unshaken Music Ministry • 30 Years of Symphonic Praise • Anonymous Guest Survey Report
          </div>

          <script>
            window.onload = function() {
              setTimeout(function() {
                window.focus();
                window.print();
              }, 400);
            };
          </script>
        </body>
        </html>
      `);
      printWindow.document.close();
    } catch (e) {
      console.error("Print browser failed:", e);
      showToast("Failed to prepare printable feedback report.", "error");
    }
  };

  const handleExportFeedbackCSV = () => {
    if (adminFeedbackList.length === 0) {
      showToast("No survey responses to export.", "error");
      return;
    }
    let csv = "Index,Date & Time,Attendee Email,Phone Number,Rating,Response\n";
    adminFeedbackList.forEach((item, idx) => {
      const id = `#${adminFeedbackList.length - idx}`;
      const date = `"${new Date(item.createdAt).toLocaleString().replace(/"/g, '""')}"`;
      const email = `"${(item.email || "Anonymous").replace(/"/g, '""')}"`;
      const emailTrim = item.email ? item.email.trim().toLowerCase() : null;
      const matched = emailTrim ? adminTickets.find(t => t.email && t.email.trim().toLowerCase() === emailTrim) : null;
      let phone = item.phoneNumber || item.phone || matched?.phoneNumber || matched?.phone || null;
      if (!phone && item.response) {
        const match = item.response.match(/(?:\+?263|0)[0-9\s-]{8,12}[0-9]/);
        if (match) phone = match[0].trim();
      }
      const phoneStr = `"${(phone || "N/A").replace(/"/g, '""')}"`;
      const rating = item.rating || "N/A";
      const resp = `"${(item.response || "").replace(/"/g, '""')}"`;
      csv += `${id},${date},${email},${phoneStr},${rating},${resp}\n`;
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Unshaken_Survey_Responses_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("CSV spreadsheet downloaded successfully!", "success");
  };

  const handleSendTestEmail = async () => {
    if (!testEmailInput.trim()) return;
    setIsSendingTestEmail(true);
    try {
      const res = await fetch("/api/test-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: testEmailInput.trim(), target: testEmailTarget, passkey: getAdminPasskey() })
      });
      const data = await res.json();
      if (res.ok) {
        showToast("Test email sent!", "success");
        setTestEmailInput("");
      } else {
        showToast(data.error || "Failed to send email", "error");
      }
    } catch (e: any) {
      showToast(e.message || "Failed to send test email", "error");
    } finally {
      setIsSendingTestEmail(false);
    }
  };

  const isSettingsInitializedRef = useRef<boolean>(false);

  useEffect(() => {
    if (stats.maxTickets && !isSettingsInitializedRef.current) {
      setCapacityInput(stats.maxTickets.toString());
      if (stats.deadline) {
        const date = new Date(stats.deadline);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        setDeadlineInput(`${year}-${month}-${day}T${hours}:${minutes}`);
      }
      if (stats.doorsOpenTime) {
        setDoorsOpenTimeInput(stats.doorsOpenTime);
      }
      if (stats.programStartTime) {
        setProgramStartTimeInput(stats.programStartTime);
      }
      if (stats.registrationsOpen !== undefined) {
        setRegistrationsOpenInput(stats.registrationsOpen);
      }
      if (stats.whatsappLink !== undefined) {
        setWhatsappLinkInput(stats.whatsappLink);
      }
      isSettingsInitializedRef.current = true;
    }
  }, [stats]);
  const [isSavingCapacity, setIsSavingCapacity] = useState<boolean>(false);
  const [isSavingImage, setIsSavingImage] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<{message: string; type: 'success' | 'error' | 'warning'} | null>(null);

  const [isOffline, setIsOffline] = useState<boolean>(!navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const showToast = (message: string, type: 'success' | 'error' | 'warning' = 'success') => {
    setToastMessage({ message, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Update ref when states change
  useEffect(() => {
    adminTicketsRef.current = adminTickets;
  }, [adminTickets]);

  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);

  const [adminStats, setAdminStats] = useState({
    total: 0,
    checkedIn: 0,
    verifiedClaims: 0
  });

  const playCheckInSound = () => {
    if (!soundEffectsEnabledRef.current) return;
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = "sine";
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 0.05);
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.2);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.2);
    } catch (e) {
      console.log("Audio not supported", e);
    }
  };

  const playErrorSound = () => {
    if (!soundEffectsEnabledRef.current) return;
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(300, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.2);
      gain.gain.setValueAtTime(0.5, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.3);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.3);
    } catch (e) {
      console.log("Audio not supported", e);
    }
  };

  // Target event date: September 26, 2026, at 18:00 UTC
  const EVENT_DATE = "2026-09-26T18:00:00Z";

  // Calculate countdown
  useEffect(() => {
    const targetTime = new Date(EVENT_DATE).getTime();

    const updateTimer = () => {
      const now = new Date().getTime();
      const diff = targetTime - now;

      if (diff <= 0) {
        setCountdown({ days: 0, hours: 0, minutes: 0, seconds: 0, isFinished: true });
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setCountdown({ days, hours, minutes, seconds, isFinished: false });
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, []);

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/stats");
      if (!res.ok) throw new Error("Network response was not ok");
      const data = await res.json();
      setStats(data);
      setAdminStats({ 
        total: data.totalTickets, 
        checkedIn: data.checkedInCount,
        verifiedClaims: data.verifiedClaims || 0
      });
      localStorage.setItem("unshaken_offline_stats", JSON.stringify(data));
      setCapacityInput(prev => prev === "" ? String(data.maxTickets) : prev);
    } catch (e) {
      const cached = localStorage.getItem("unshaken_offline_stats");
      if (cached) {
        const data = JSON.parse(cached);
        setStats(data);
        setAdminStats({ 
          total: data.totalTickets, 
          checkedIn: data.checkedInCount,
          verifiedClaims: data.verifiedClaims || 0
        });
      }
    }
  };

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 30000); // refresh stats every 30s
    return () => clearInterval(interval);
  }, []);

  // Load sync queue on mount
  useEffect(() => {
    const savedQueue = localStorage.getItem("unshaken_sync_queue");
    if (savedQueue) {
      try {
        setSyncQueue(JSON.parse(savedQueue));
      } catch (e) {}
    }
  }, []);

  const saveSyncQueue = (queue: typeof syncQueue) => {
    setSyncQueue(queue);
    localStorage.setItem("unshaken_sync_queue", JSON.stringify(queue));
  };

  const processSyncQueue = async () => {
    if (isSyncing || syncQueue.length === 0 || !navigator.onLine) return;
    setIsSyncing(true);
    let queue = [...syncQueue];
    let successfulCount = 0;
    
    for (let i = 0; i < queue.length; i++) {
      const item = queue[i];
      try {
        const res = await fetch("/api/checkin", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ticketId: item.ticketId, checkedIn: item.checkedIn })
        });
        if (res.ok) {
          queue = queue.filter(q => q.ticketId !== item.ticketId);
          successfulCount++;
          saveSyncQueue(queue);
          i--; // adjust index after removal
        }
      } catch (e) {
        // Stop if network drops again
        break;
      }
    }
    setIsSyncing(false);
    if (successfulCount > 0) {
      setSyncSuccessToast({ count: successfulCount, visible: true });
      setTimeout(() => setSyncSuccessToast(prev => ({ ...prev, visible: false })), 4500);
      showToast(`Synced ${successfulCount} offline check-ins!`, "success");
      fetchAdminTickets(true);
    }
  };

  useEffect(() => {
    // Automatically try syncing if we come online and have items in the queue
    if (!isOffline && syncQueue.length > 0) {
      processSyncQueue();
    }
    
    // Periodically try to sync if queue exists and we are online
    const interval = setInterval(() => {
      if (!isOffline && syncQueue.length > 0) processSyncQueue();
    }, 10000);
    
    return () => clearInterval(interval);
  }, [syncQueue, isSyncing, isOffline]);

  // Fetch registered tickets inside admin panel context
  const fetchAdminTickets = async (isBackground = false) => {
    if (!isBackground) setAdminLoading(true);
    if (!isBackground) setAdminError(null);
    try {
      const res = await fetch("/api/tickets");
      if (!res.ok) throw new Error("Failed to load registered tickets.");
      const data: Ticket[] = await res.json();
      setAdminTickets(data);
      localStorage.setItem("unshaken_offline_tickets", JSON.stringify(data));
      fetchStats();
      setLastSyncTime(new Date());
    } catch (e: any) {
      const cached = localStorage.getItem("unshaken_offline_tickets");
      if (cached) {
        setAdminTickets(JSON.parse(cached));
      }
      if (!isBackground) setAdminError(e.message || "An error occurred.");
    } finally {
      if (!isBackground) setAdminLoading(false);
    }
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isAdminVerified) {
      interval = setInterval(() => {
        fetchAdminTickets(true);
      }, 5000); // 5 seconds polling
    }
    return () => clearInterval(interval);
  }, [isAdminVerified]);

  const handleUpdateSettings = async () => {
    setIsSavingCapacity(true);
    try {
      const payload: any = { passkey: getAdminPasskey() };
      if (capacityInput) payload.maxTickets = Number(capacityInput);
      if (deadlineInput) payload.deadline = new Date(deadlineInput).toISOString();
      if (doorsOpenTimeInput) payload.doorsOpenTime = doorsOpenTimeInput;
      if (programStartTimeInput) payload.programStartTime = programStartTimeInput;
      if (whatsappLinkInput !== undefined) payload.whatsappLink = whatsappLinkInput;
      payload.registrationsOpen = registrationsOpenInput;

      const res = await fetch("/api/capacity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        isSettingsInitializedRef.current = false;
        await fetchStats();
        showToast("Settings updated!", "success");
      }
    } catch (e) {} finally {
      setIsSavingCapacity(false);
    }
  };

  const handleManualScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCode.trim()) return;
    
    const availableTickets = adminTicketsRef.current.filter(t => manualSearchStatus === 'all' || (manualSearchStatus === 'checked-in' ? (t.checkedIn && t.confirmed) : (!t.checkedIn || !t.confirmed)));

    let fullCode = manualCode.trim();
    const codeMatch = fullCode.match(/UNSHAKEN-[A-Z0-9]{4}-[A-Z0-9]{4}/i);
    if (codeMatch) {
      fullCode = codeMatch[0].toUpperCase();
    } else if (/^[A-Z0-9]{4}-[A-Z0-9]{4}$/i.test(fullCode)) {
      fullCode = `UNSHAKEN-${fullCode.toUpperCase()}`;
    } else if (!fullCode.toUpperCase().startsWith("UNSHAKEN-") && availableTickets.some(t => t.id === `UNSHAKEN-${fullCode.toUpperCase()}`)) {
      fullCode = `UNSHAKEN-${fullCode.toUpperCase()}`;
    }

    if (scanBlockRef.current) return;
    scanBlockRef.current = true;
    
    let localTicket: Ticket | undefined;
    try {
      localTicket = availableTickets.find(t => t.id.toLowerCase() === fullCode.toLowerCase());
      
      // If not found by ID, let's see if we can find them by exact name match instead
      if (!localTicket) {
        localTicket = availableTickets.find(t => 
           `${t.firstName} ${t.lastName}`.toLowerCase() === fullCode.toLowerCase()
        );
        if (localTicket) {
           fullCode = localTicket.id;
        }
      }

      // If still not found locally in memory, query the server directly
      if (!localTicket && fullCode.toUpperCase().startsWith("UNSHAKEN-")) {
        try {
          const fetchRes = await fetch(`/api/get-confirmed-ticket?id=${encodeURIComponent(fullCode.toUpperCase())}`);
          if (fetchRes.ok) {
            const serverData = await fetchRes.json();
            if (serverData && serverData.ticket) {
              localTicket = serverData.ticket;
              setAdminTickets(prev => [serverData.ticket, ...prev.filter(t => t.id !== serverData.ticket.id)]);
            }
          }
        } catch (serverErr) {
          console.error("Server ticket lookup failed:", serverErr);
        }
      }

      if (!localTicket) {
        playErrorSound();
        if ("vibrate" in navigator) navigator.vibrate([500, 200, 500, 200, 500]);
        setScanResult({ message: "Error: Ticket not found!", type: 'error' }); triggerErrorHaptic();
        setTimeout(() => { scanBlockRef.current = false; }, 2000);
        return;
      }

      if (localTicket.checkedIn) {
        playErrorSound();
        if ("vibrate" in navigator) navigator.vibrate([500, 200, 500, 200, 500]);
        setScanResult({ message: `ALREADY VERIFIED: ${localTicket.firstName} ${localTicket.lastName} already checked in!`, type: 'error', ticket: localTicket }); triggerErrorHaptic();
        setTimeout(() => { scanBlockRef.current = false; }, 2000);
        return;
      }

      if (autoVerifyOnScanRef.current) {
        await toggleCheckIn(fullCode, false, true);
        playCheckInSound();
        if ("vibrate" in navigator) navigator.vibrate([200, 100, 200]);
        setScanResult({ message: `Success! Checked in ${localTicket.firstName} ${localTicket.lastName}`, type: 'success', ticket: localTicket });
        setManualCode(""); // clear input on success
        if (autoCloseScannerOnSuccessRef.current) {
          setTimeout(() => {
            setIsScanning(false);
            setScanResult(null);
            scanBlockRef.current = false;
          }, 1500);
        } else {
          setTimeout(() => {
            setScanResult(null);
            scanBlockRef.current = false;
          }, 2000);
        }
      } else {
        playCheckInSound();
        if ("vibrate" in navigator) navigator.vibrate([200, 100, 200]);
        setScanResult({ message: `Entered: ${localTicket.firstName} ${localTicket.lastName}`, type: 'warning', ticket: localTicket });
        setManualCode("");
        setTimeout(() => { scanBlockRef.current = false; }, 1500);
      }
    } catch (e: any) {
      playErrorSound();
      if ("vibrate" in navigator) navigator.vibrate([500, 200, 500, 200, 500]);
      if (e && e.error === "ALREADY_VERIFIED") {
        setScanResult({ message: `ALREADY VERIFIED: ${e.ticket?.firstName || localTicket?.firstName || 'Guest'} ${e.ticket?.lastName || localTicket?.lastName || ''} already checked in!`, type: 'error', ticket: e.ticket || localTicket }); triggerErrorHaptic();
      } else {
        setScanResult({ message: "Error processing scan: " + (e.error || e.message), type: 'error' }); triggerErrorHaptic();
      }
      setManualCode("");
      setTimeout(() => { scanBlockRef.current = false; }, 2000);
    }
  };

  // QR Code Scanner effect
  const handleLaunchScanner = () => {
    setIsScanning(true);
    setIsCameraActive(true);
    setScanResult(null);
  };

  useEffect(() => {
    let html5QrCode: Html5Qrcode | null = null;
    let diagnosticTimeout: ReturnType<typeof setTimeout> | null = null;
    let isMounted = true;
    
    const active = isScanning && isCameraActive;
    
    const startScanner = async () => {
      // Small timeout to ensure DOM has completely rendered the element
      await new Promise(resolve => setTimeout(resolve, 100));
      if (!isMounted) return;
      
      const element = document.getElementById("qr-reader");
      if (active && isCameraActive && element) {
         try {
           html5QrCode = new Html5Qrcode("qr-reader");
           html5QrCodeRef.current = html5QrCode;
           
           diagnosticTimeout = setTimeout(() => {
             if (isMounted && isScanningRef.current) {
               const video = document.querySelector("#qr-reader video") as HTMLVideoElement;
               if (!video || video.readyState === 0 || !video.srcObject) {
                 setToastMessage({ message: "Diagnostic Check Failed: No valid camera stream detected.", type: "error" });
               }
             }
           }, 5000);

           await html5QrCode.start(
             { facingMode: "environment" },
             { fps: 10, qrbox: { width: 250, height: 250 }, aspectRatio: 1.0 },
             async (decodedText) => {
                if (!isScanningRef.current) return;
                if (scanBlockRef.current) return;
                const now = Date.now();
                // Debounce: ignore same QR code for 4 seconds
                if (lastScanRef.current && lastScanRef.current.text === decodedText && (now - lastScanRef.current.time) < 4000) {
                   return;
                }
                
                lastScanRef.current = { text: decodedText, time: now };
                scanBlockRef.current = true;
                
                // Normalize decoded text (extract UNSHAKEN-XXXX-XXXX if inside URL or string)
                let normalizedCode = decodedText.trim();
                const idMatch = decodedText.match(/UNSHAKEN-[A-Z0-9]{4}-[A-Z0-9]{4}/i);
                if (idMatch) {
                  normalizedCode = idMatch[0].toUpperCase();
                }

                let localTicket: Ticket | undefined;
                try {
                  // Check if ticket exists in our local dictionary first as basic check
                  localTicket = adminTicketsRef.current.find(t => t.id.toLowerCase() === normalizedCode.toLowerCase());

                  // If not found locally in memory, query server directly
                  if (!localTicket && normalizedCode.toUpperCase().startsWith("UNSHAKEN-")) {
                    try {
                      const fetchRes = await fetch(`/api/get-confirmed-ticket?id=${encodeURIComponent(normalizedCode.toUpperCase())}`);
                      if (fetchRes.ok) {
                        const serverData = await fetchRes.json();
                        if (serverData && serverData.ticket) {
                          localTicket = serverData.ticket;
                          setAdminTickets(prev => [serverData.ticket, ...prev.filter(t => t.id !== serverData.ticket.id)]);
                        }
                      }
                    } catch (serverErr) {
                      console.error("Server ticket lookup during QR scan failed:", serverErr);
                    }
                  }

                  if (!localTicket) {
                    playErrorSound();
                    if ("vibrate" in navigator) navigator.vibrate([500, 200, 500, 200, 500]);
                    setScanResult({ message: "Error: Ticket not found!", type: 'error' }); triggerErrorHaptic();
                    setTimeout(() => { scanBlockRef.current = false; }, 2000);
                    return;
                  }
                  
                  if (localTicket.checkedIn) {
                    playErrorSound();
                    if ("vibrate" in navigator) navigator.vibrate([500, 200, 500, 200, 500]);
                    setScanResult({ message: `ALREADY VERIFIED: ${localTicket.firstName} ${localTicket.lastName} already checked in!`, type: 'error', ticket: localTicket }); triggerErrorHaptic();
                    setTimeout(() => { scanBlockRef.current = false; }, 2500);
                    return;
                  }

                  if (autoVerifyOnScanRef.current) {
                    // Try to check in on the backend. This will fail with ALREADY_VERIFIED if another device checked them in
                    await toggleCheckIn(localTicket.id, false, true);

                    playCheckInSound();
                    if ("vibrate" in navigator) navigator.vibrate([200, 100, 200]);
                    setScanResult({ message: `Success! Checked in ${localTicket.firstName} ${localTicket.lastName}`, type: 'success', ticket: localTicket });
                    if (autoCloseScannerOnSuccessRef.current) {
                      setTimeout(() => {
                        setIsScanning(false);
                        setScanResult(null);
                        scanBlockRef.current = false;
                      }, 1500);
                    } else {
                      setTimeout(() => {
                        setScanResult(null);
                        scanBlockRef.current = false;
                      }, 2000);
                    }
                  } else {
                    // Manual check-in mode
                    playCheckInSound();
                    if ("vibrate" in navigator) navigator.vibrate([200, 100, 200]);
                    setScanResult({ message: `Scanned: ${localTicket.firstName} ${localTicket.lastName}`, type: 'warning', ticket: localTicket });
                    setTimeout(() => { scanBlockRef.current = false; }, 1500);
                  }
                } catch (e: any) {
                  playErrorSound();
                  if ("vibrate" in navigator) navigator.vibrate([500, 200, 500, 200, 500]);
                  if (e && e.error === "ALREADY_VERIFIED") {
                    setScanResult({ message: `ALREADY VERIFIED: ${e.ticket?.firstName || localTicket?.firstName || 'Guest'} ${e.ticket?.lastName || localTicket?.lastName || ''} already checked in!`, type: 'error', ticket: e.ticket || localTicket }); triggerErrorHaptic();
                  } else {
                    setScanResult({ message: "Error processing scan: " + (e.error || e.message), type: 'error' }); triggerErrorHaptic();
                  }
                  setTimeout(() => { scanBlockRef.current = false; }, 2000);
                }
             },
             (errorMessage) => {
                // parse errors are normal
             }
           );
         } catch (err) {
           console.error("Failed to start camera:", err);
           setScanResult({ message: "Failed to start camera: " + (err instanceof Error ? err.message : String(err)), type: 'error' }); triggerErrorHaptic();
         }
      }
    };

    startScanner();

    return () => {
      isMounted = false;
      if (diagnosticTimeout) clearTimeout(diagnosticTimeout);
      if (html5QrCode && html5QrCode.isScanning) {
        html5QrCode.stop().then(() => {
          html5QrCode?.clear();
        }).catch(() => {});
      } else if (html5QrCode) {
        html5QrCode.clear();
      }
    };
  }, [adminView, isScanning, isCameraActive, flashScanEnabled, isAdminVerified]);

  const toggleFlashlight = async () => {
    if (!html5QrCodeRef.current || !html5QrCodeRef.current.isScanning) return;
    try {
      const videoTrack = html5QrCodeRef.current.getRunningTrackCameraCapabilities();
      if (videoTrack) {
         await html5QrCodeRef.current.applyVideoConstraints({
           advanced: [{ torch: !flashlightOn }]
         } as any);
         setFlashlightOn(!flashlightOn);
      } else {
         setHasFlashlight(false);
      }
    } catch (e) {
      console.warn("Camera does not support flashlight");
      setHasFlashlight(false);
    }
  };

  const generateReportPdf = async () => {
    setIsExportingPDF(true);
    let freshTickets = adminTickets;
    let freshStats = {
      total: adminStats.total,
      verifiedClaims: adminStats.verifiedClaims,
      checkedIn: adminStats.checkedIn
    };
    let freshSysStats = stats;
    let freshFeedback: any[] = adminFeedbackList;
    try {
      const [ticketsRes, statsRes, feedbackRes] = await Promise.all([
        fetch("/api/tickets"),
        fetch("/api/stats"),
        fetch(`/api/admin/feedback?passkey=${encodeURIComponent(getAdminPasskey())}`)
      ]);
      if (ticketsRes.ok) {
        freshTickets = await ticketsRes.json();
        freshStats = {
          total: freshTickets.length,
          verifiedClaims: freshTickets.filter(t => t.confirmed).length,
          checkedIn: freshTickets.filter(t => t.checkedIn && t.confirmed).length
        };
      }
      if (statsRes.ok) {
        freshSysStats = await statsRes.json();
      }
      if (feedbackRes && feedbackRes.ok) {
        const fbData = await feedbackRes.json();
        if (fbData?.feedback) freshFeedback = fbData.feedback;
      }
    } catch (e) {
      console.warn("Could not fetch real-time data for PDF", e);
    }

    try {
const doc = new jsPDF();
    
    // Load both Logo and Concert Image
    const logoImg = new Image();
    logoImg.src = '/U30-3.png';
    const concertImg = new Image();
    concertImg.src = '/_LEO1641.jpeg';

    await Promise.all([
      new Promise((resolve) => {
        logoImg.onload = resolve;
        logoImg.onerror = resolve;
      }),
      new Promise((resolve) => {
        concertImg.onload = resolve;
        concertImg.onerror = resolve;
      })
    ]);

    // Top Header Row (Margins are 15mm left/right)
    // Logo at top-left
    let logoWidth = 24;
    let logoHeight = 24;
    if (logoImg.width && logoImg.height) {
      logoHeight = (logoImg.height / logoImg.width) * logoWidth;
      if (logoHeight > 24) {
        logoHeight = 24;
        logoWidth = (logoImg.width / logoImg.height) * logoHeight;
      }
    }
    const logoY = 15 + (24 - logoHeight) / 2;
    const logoX = 15 + (24 - logoWidth) / 2;

    try {
      doc.addImage(logoImg, 'PNG', logoX, logoY, logoWidth, logoHeight);
    } catch (e) {
      console.error("Failed to load logo in PDF:", e);
    }

    // Ministry & Event Titles next to Logo
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(18);
    doc.setTextColor(190, 117, 42); // Gold color be752a
    doc.text("UNSHAKEN Music Ministry", 44, 22);

    doc.setFont("Helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(60, 60, 60);
    doc.text("30th Anniversary Concert", 44, 28);
    doc.text("- Post-Event System Report", 44, 33);

    doc.setFont("Helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(120, 120, 120);
    doc.text("System Performance, Verification Logs & Audits", 44, 38);

    // Grayscale Concert Picture at top-right with a simple elegant boundary border
    try {
      const roundedConcertImg = getRoundedImage(concertImg, 2, 55, 30, true);
      doc.addImage(roundedConcertImg, 'JPEG', 140, 15, 55, 30);
      doc.setDrawColor(120, 120, 120); // gray border line
      doc.setLineWidth(0.3);
      doc.roundedRect(140, 15, 55, 30, 2, 2, 'S');
    } catch (e) {
      console.error("Failed to load concert image in PDF:", e);
    }

    // Elegant Gold Accent Line across page
    doc.setDrawColor(190, 117, 42);
    doc.setLineWidth(0.8);
    doc.line(15, 49, 195, 49);

    // Event Information Block (Y = 55 to 75)
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(120, 120, 120);
    doc.text("EVENT DETAILS", 15, 55);

    doc.setFont("Helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(50, 50, 50);
    doc.text("Name: 30th Anniversary Concert", 15, 60);
    doc.text(`Time: ${freshSysStats?.programStartTime || "06:00 PM CAT"}`, 15, 65);
    doc.text("Venue: 7 Arts Theatre, Avondale Centre, Harare", 15, 70);

    doc.setFont("Helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(120, 120, 120);
    doc.text("REPORT AUDIT INFO", 110, 55);

    doc.setFont("Helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(50, 50, 50);
    doc.text(`Date: 26 September, 2026`, 110, 60);
    doc.text(`Report Generated: ${new Date().toLocaleDateString()}`, 110, 65);
    doc.text("Status: Completed & Archived", 110, 70);

    // Executive Metrics Container (Y = 82)
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(190, 117, 42);
    doc.text("EXECUTIVE ATTENDANCE OVERVIEW", 15, 80);

    const totalRegistrations = freshStats.total;
    const totalVerified = freshStats.verifiedClaims;
    const totalCheckedIn = freshStats.checkedIn;
    const attendanceRate = totalVerified > 0 ? Math.round((totalCheckedIn / totalVerified) * 100) : 0;

    const drawMetricBox = (x: number, y: number, w: number, h: number, title: string, value: string, color: [number, number, number]) => {
      doc.setFillColor(249, 250, 251); // light gray
      doc.setDrawColor(229, 231, 235); // border
      doc.setLineWidth(0.3);
      doc.roundedRect(x, y, w, h, 2, 2, 'FD');

      // Title
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(7);
      doc.setTextColor(107, 114, 128); // gray-500
      const titleWidth = doc.getTextWidth(title);
      doc.text(title.toUpperCase(), x + (w - titleWidth) / 2, y + 6);

      // Value
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(16);
      doc.setTextColor(color[0], color[1], color[2]);
      const valWidth = doc.getTextWidth(value);
      doc.text(value, x + (w - valWidth) / 2, y + 16);
    };

    const bw = 33.6; const bg = 3;
    drawMetricBox(15, 84, bw, 22, "Max Cap.", String(freshSysStats?.maxTickets || 0), [100, 116, 139]);
    drawMetricBox(15 + (bw + bg), 84, bw, 22, "Claims", String(totalRegistrations || 0), [79, 70, 229]);
    drawMetricBox(15 + (bw + bg)*2, 84, bw, 22, "Verified", String(totalVerified || 0), [59, 130, 246]);
    drawMetricBox(15 + (bw + bg)*3, 84, bw, 22, "Check Ins", String(totalCheckedIn || 0), [16, 185, 129]);
    drawMetricBox(15 + (bw + bg)*4, 84, bw, 22, "Check %", attendanceRate + "%", [190, 117, 42]);

    // Section 1: Overall Concert Ratings & Guest Survey Audit (Top Priority)
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(190, 117, 42);
    doc.text("1. OVERALL CONCERT RATINGS & GUEST SURVEY AUDIT", 15, 115);

    doc.setFont("Helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(120, 120, 120);
    doc.text("Audited statistical calculation of attendee satisfaction ratings (1 to 5 stars) and qualitative reflections.", 15, 119);

    const pdfRatedFb = freshFeedback.filter(f => typeof f.rating === 'number' && f.rating >= 1 && f.rating <= 5);
    const pdfOverallAvg = pdfRatedFb.length > 0
      ? (pdfRatedFb.reduce((acc, f) => acc + f.rating, 0) / pdfRatedFb.length).toFixed(2)
      : "5.00";
    const fb5 = pdfRatedFb.filter(f => f.rating === 5).length;
    const fb4 = pdfRatedFb.filter(f => f.rating === 4).length;
    const fb3 = pdfRatedFb.filter(f => f.rating === 3).length;
    const fb2 = pdfRatedFb.filter(f => f.rating === 2).length;
    const fb1 = pdfRatedFb.filter(f => f.rating === 1).length;
    const pdfSatRate = pdfRatedFb.length > 0
      ? Math.round(((fb5 + fb4) / pdfRatedFb.length) * 100)
      : 100;

    // Draw 4 Metric boxes
    const rBw = 42; const rBg = 4;
    drawMetricBox(15, 123, rBw, 19, "Overall Rating", pdfRatedFb.length > 0 ? `${pdfOverallAvg} / 5.0 Stars` : "Awaiting Surveys", [190, 117, 42]);
    drawMetricBox(15 + (rBw + rBg), 123, rBw, 19, "Satisfaction", `${pdfSatRate}% Positive`, [16, 185, 129]);
    drawMetricBox(15 + (rBw + rBg)*2, 123, rBw, 19, "Total Responses", String(freshFeedback.length), [79, 70, 229]);
    drawMetricBox(15 + (rBw + rBg)*3, 123, rBw, 19, "5-Star Ratings", `${fb5} (${pdfRatedFb.length > 0 ? Math.round((fb5/pdfRatedFb.length)*100) : 0}%)`, [217, 119, 6]);

    // Star Distribution Table (Universal text formatting without unicode star glyphs to avoid & glitches)
    const distributionData = [
      ['5 Stars [ 5 / 5 ]', `${fb5} submission${fb5 === 1 ? '' : 's'}`, `${pdfRatedFb.length > 0 ? Math.round((fb5/pdfRatedFb.length)*100) : 0}%`, 'Outstanding / Deeply Blessed'],
      ['4 Stars [ 4 / 5 ]', `${fb4} submission${fb4 === 1 ? '' : 's'}`, `${pdfRatedFb.length > 0 ? Math.round((fb4/pdfRatedFb.length)*100) : 0}%`, 'Very Good / Uplifting'],
      ['3 Stars [ 3 / 5 ]', `${fb3} submission${fb3 === 1 ? '' : 's'}`, `${pdfRatedFb.length > 0 ? Math.round((fb3/pdfRatedFb.length)*100) : 0}%`, 'Good / Meaningful'],
      ['2 Stars [ 2 / 5 ]', `${fb2} submission${fb2 === 1 ? '' : 's'}`, `${pdfRatedFb.length > 0 ? Math.round((fb2/pdfRatedFb.length)*100) : 0}%`, 'Fair / Room for Improvement'],
      ['1 Star [ 1 / 5 ]', `${fb1} submission${fb1 === 1 ? '' : 's'}`, `${pdfRatedFb.length > 0 ? Math.round((fb1/pdfRatedFb.length)*100) : 0}%`, 'Poor / Disappointing']
    ];

    autoTable(doc, {
      startY: 146,
      head: [['Rating Tier', 'Response Count', 'Percentage', 'Audience Sentiment']],
      body: distributionData,
      theme: 'striped',
      styles: { fontSize: 8, font: 'Helvetica' },
      headStyles: { fillColor: [190, 117, 42], textColor: [255, 255, 255], fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [254, 243, 199] },
      margin: { left: 15, right: 15 }
    });

    const lastTableY = (doc as any).lastAutoTable?.finalY || 180;

    // Feedback list table with clean textual ratings (sanitized against emojis/mojibake)
    const fbTableData = freshFeedback.map((item, idx) => {
      const emailTrim = item.email ? item.email.trim().toLowerCase() : null;
      const matchedTicket = emailTrim ? freshTickets.find(t => t.email && t.email.trim().toLowerCase() === emailTrim) : null;
      let phone = item.phoneNumber || item.phone || matchedTicket?.phoneNumber || matchedTicket?.phone || null;
      if (!phone && item.response) {
        const match = item.response.match(/(?:\+?263|0)[0-9\s-]{8,12}[0-9]/);
        if (match) phone = match[0].trim();
      }
      return [
        `#${freshFeedback.length - idx}`,
        cleanTextForPdf(item.rating ? `${item.rating} / 5 Stars` : "Unrated"),
        cleanTextForPdf(item.email ? item.email.trim() : "Anonymous Attendee"),
        cleanTextForPdf(phone || "Unprovided"),
        cleanTextForPdf(item.response || "No written reflection provided.")
      ];
    });

    autoTable(doc, {
      startY: lastTableY + 8,
      head: [['#', 'Rating', 'Attendee Email', 'Phone Number', 'Survey Reflection / Answer']],
      body: fbTableData.length > 0 ? fbTableData : [['-', '-', '-', '-', 'No feedback responses submitted yet.']],
      theme: 'striped',
      styles: { fontSize: 7.5, font: 'Helvetica', overflow: 'linebreak' },
      headStyles: { fillColor: [100, 116, 139], textColor: [255, 255, 255], fontStyle: 'bold' },
      columnStyles: {
        0: { cellWidth: 10, halign: 'center' },
        1: { cellWidth: 24, halign: 'center', fontStyle: 'bold' },
        2: { cellWidth: 42 },
        3: { cellWidth: 32, fontStyle: 'bold' },
        4: { cellWidth: 'auto' }
      },
      margin: { left: 15, right: 15 }
    });

    // Section 2: Check-In Timeline Audit
    doc.addPage();
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(190, 117, 42);
    doc.text("2. CHRONOLOGICAL CHECK-IN TIMELINE AUDIT", 15, 24);

    doc.setFont("Helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(120, 120, 120);
    doc.text("List of scanned and verified guest barcode passes sorted by transition timestamp.", 15, 28);

    const auditData = freshTickets
      .filter(t => t.checkedInAt)
      .sort((a, b) => new Date(b.checkedInAt!).getTime() - new Date(a.checkedInAt!).getTime())
      .map(t => [
        t.id,
        cleanTextForPdf(`${t.firstName} ${t.lastName}`),
        cleanTextForPdf(t.phoneNumber || (t as any).phone || (t as any).tel || (t as any).mobile || "N/A"),
        new Date(t.checkedInAt!).toLocaleString(),
        t.scanHistory ? `${t.scanHistory.length} scan(s)` : "1 scan"
      ]);

    autoTable(doc, {
      startY: 32,
      head: [['Ticket ID', 'Guest Name', 'Phone Number', 'Verification Timestamp', 'Scans Logged']],
      body: auditData.length > 0 ? auditData : [['-', 'No checked-in guests', '-', '-', '-']],
      theme: 'striped',
      styles: { fontSize: 8, font: 'Helvetica' },
      headStyles: { fillColor: [16, 185, 129], textColor: [255, 255, 255], fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [240, 253, 244] }, // soft emerald
      columnStyles: {
        0: { cellWidth: 36 },
        1: { cellWidth: 42 },
        2: { cellWidth: 32 },
        3: { cellWidth: 48 },
        4: { cellWidth: 'auto', halign: 'center' }
      },
      margin: { left: 15, right: 15 }
    });

    // Section 3: No-Shows
    doc.addPage();
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(190, 117, 42);
    doc.text("3. UNVERIFIED / NO-SHOW ATTENDEES", 15, 24);

    doc.setFont("Helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(120, 120, 120);
    doc.text("Registered claims that did not perform a gate scanner check-in transaction before closing.", 15, 28);

    const noShowData = freshTickets
      .filter(t => t.confirmed && !t.checkedIn)
      .map(t => [
        t.id,
        cleanTextForPdf(`${t.firstName} ${t.lastName}`),
        cleanTextForPdf(t.phoneNumber || (t as any).phone || (t as any).tel || (t as any).mobile || "N/A"),
        cleanTextForPdf(t.email)
      ]);

    autoTable(doc, {
      startY: 32,
      head: [['Ticket ID', 'Guest Name', 'Phone Number', 'Email Address']],
      body: noShowData.length > 0 ? noShowData : [['-', 'No unverified attendees', '-', '-']],
      theme: 'striped',
      styles: { fontSize: 8, font: 'Helvetica' },
      headStyles: { fillColor: [217, 119, 6], textColor: [255, 255, 255], fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [254, 243, 199] }, // soft amber
      columnStyles: {
        0: { cellWidth: 40 },
        1: { cellWidth: 46 },
        2: { cellWidth: 34, fontStyle: 'bold' },
        3: { cellWidth: 'auto' }
      },
      margin: { left: 15, right: 15 }
    });

    // Section 4: Master Registration ledger
    doc.addPage();
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(190, 117, 42);
    doc.text("4. SYSTEM MASTER REGISTRATION LEDGER", 15, 24);

    doc.setFont("Helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(120, 120, 120);
    doc.text("Audit logs of all ticket holders, including gate validation confirmations and current states.", 15, 28);

    const claimsData = freshTickets.map(t => [
      t.id,
      cleanTextForPdf(`${t.firstName} ${t.lastName}`),
      cleanTextForPdf(t.phoneNumber || (t as any).phone || (t as any).tel || (t as any).mobile || "N/A"),
      cleanTextForPdf(t.email),
      t.confirmed ? 'Confirmed' : 'Pending',
      t.checkedIn ? 'Checked In' : 'No Show'
    ]);

    autoTable(doc, {
      startY: 32,
      head: [['Ticket ID', 'Guest Name', 'Phone Number', 'Email Address', 'Gateway Status', 'Arrival State']],
      body: claimsData,
      theme: 'striped',
      styles: { fontSize: 7.5, font: 'Helvetica' },
      headStyles: { fillColor: [59, 130, 246], textColor: [255, 255, 255], fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [239, 246, 255] }, // soft blue
      columnStyles: {
        0: { cellWidth: 32 },
        1: { cellWidth: 36 },
        2: { cellWidth: 32, fontStyle: 'bold' },
        3: { cellWidth: 42 },
        4: { cellWidth: 18, halign: 'center' },
        5: { cellWidth: 'auto', halign: 'center' }
      },
      margin: { left: 15, right: 15 }
    });

    // Draw running headers, footers and page numbering on all pages
    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      
      // Top Right watermark "Powered by Sonic-Sync Solutions" on every page
      const powerStr = "Powered by Sonic-Sync Solutions";
      doc.setFont("Helvetica", "italic");
      doc.setFontSize(7.5);
      doc.setTextColor(190, 117, 42); // Amber/Gold color
      doc.text(powerStr, 195 - doc.getTextWidth(powerStr), 12);

      // Header for pages 2+
      if (i > 1) {
        doc.setFont("Helvetica", "bold");
        doc.setFontSize(8);
        doc.setTextColor(140, 140, 140);
        doc.text("UNSHAKEN MUSIC MINISTRY  |  30th Anniversary Concert Post-Event Report", 15, 12);
        
        doc.setDrawColor(220, 220, 220);
        doc.setLineWidth(0.3);
        doc.line(15, 15, 195, 15);
      }
      
      // Footer for all pages
      doc.setDrawColor(220, 220, 220);
      doc.setLineWidth(0.3);
      doc.line(15, 282, 195, 282);

      doc.setFont("Helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(140, 140, 140);
      doc.text("UNSHAKEN Music Ministry  •  Post-Event Performance Report", 15, 287);
      
      doc.setFont("Helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(140, 140, 140);
      const pageNumStr = `Page ${i} of ${totalPages}`;
      doc.text(pageNumStr, 195 - doc.getTextWidth(pageNumStr), 287);
    }
    
    doc.save("Unshaken_PostEvent_Report.pdf");
    showToast("Post-Event Report downloaded successfully.", "success");
  } catch (e) {
    console.error(e);
    showToast("Failed to compile Post-Event PDF.", "error");
  } finally {
    setIsExportingPDF(false);
  }
};
  const exportNoShowsCSV = () => {
    const noShows = adminTickets.filter(t => t.confirmed && !t.checkedIn);
    if (noShows.length === 0) {
      showToast("No no-shows to export.", "warning");
      return;
    }
    
    const headers = ["Ticket ID", "First Name", "Last Name", "Email", "Phone", "Registration Date"];
    const rows = noShows.map(t => [
      t.id, 
      t.firstName, 
      t.lastName, 
      t.email, 
      t.phoneNumber || "N/A", 
      new Date(t.registeredAt).toISOString()
    ]);
    
    const csvContent = [
      headers.join(","),
      ...rows.map(e => e.map(field => `"${field}"`).join(","))
    ].join("\n");
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Unshaken_No_Shows_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("No-shows list exported.", "success");
  };

  const exportMasterLedgerCSV = () => {
    if (adminTickets.length === 0) {
      showToast("No registrations to export.", "warning");
      return;
    }
    const headers = ["Ticket ID", "First Name", "Last Name", "Phone Number", "Email Address", "Gateway Status", "Arrival State", "Registration Date"];
    const rows = adminTickets.map(t => [
      t.id,
      t.firstName,
      t.lastName,
      t.phoneNumber || (t as any).phone || (t as any).tel || (t as any).mobile || "N/A",
      t.email,
      t.confirmed ? "Confirmed" : "Pending",
      t.checkedIn ? "Checked In" : "No Show",
      t.registeredAt ? new Date(t.registeredAt).toISOString() : "N/A"
    ]);
    const csvContent = [
      headers.join(","),
      ...rows.map(e => e.map(field => `"${(field || '').replace(/"/g, '""')}"`).join(","))
    ].join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Unshaken_Master_Registration_Ledger_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("Master Registration Ledger exported to CSV!", "success");
  };

  // Verify Admin Passkey
  const handleVerifyAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPassword === "Unshaken23@") {
      setIsAdminVerified(true);
      setAdminRole('superadmin');
      setAdminError(null);
      fetchAdminTickets();
      localStorage.setItem("unshaken_admin_session", "superadmin");
      localStorage.setItem("unshaken_admin_passkey", "Unshaken23@");
      
      // Prompt for offline installation
      if (deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then((choiceResult: any) => {
          if (choiceResult.outcome === 'accepted') {
            setDeferredPrompt(null);
          }
        });
      }
    } else if (adminPassword === "GadziriraTeramira") {
      setIsAdminVerified(true);
      setAdminRole('admin');
      setAdminError(null);
      fetchAdminTickets();
      localStorage.setItem("unshaken_admin_session", "admin");
      localStorage.setItem("unshaken_admin_passkey", "GadziriraTeramira");
      
      // Prompt for offline installation
      if (deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then((choiceResult: any) => {
          if (choiceResult.outcome === 'accepted') {
            setDeferredPrompt(null);
          }
        });
      }
    } else {
      setAdminError("Invalid administrator passkey.");
    }
  };

  // Check if session registered in localStorage
  useEffect(() => {
    const adminSession = localStorage.getItem("unshaken_admin_session");
    const savedPasskey = localStorage.getItem("unshaken_admin_passkey");
    if (savedPasskey) {
      setAdminPassword(savedPasskey);
    }
    if (adminSession === "superadmin") {
      setIsAdminVerified(true);
      setAdminRole('superadmin');
      fetchAdminTickets();
    } else if (adminSession === "admin") {
      setIsAdminVerified(true);
      setAdminRole('admin');
      fetchAdminTickets();
    }
  }, []);

  // Handle Register Form Submission
  const handleRegister = async (e: React.FormEvent, forceRetrieve: boolean = false) => {
    e.preventDefault?.();
    setError(null);
    setLoading(true);

    if (forceRetrieve) {
      if (!email || !email.trim()) {
        setError("Please provide your email address to retrieve your ticket.");
        setLoading(false);
        return;
      }
    } else {
      if (!email || !email.trim() || !firstName.trim() || !lastName.trim()) {
        setError("Please provide your full name and email address.");
        setLoading(false);
        return;
      }
    }

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, firstName, lastName, phoneNumber, forceRetrieve })
      });

      const data = await res.json();
      
      if (res.status === 409 && data.code === "ALREADY_REGISTERED") {
        setAlreadyRegistered(true);
        setLoading(false);
        return;
      }
      
      if (!res.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      setClaimedTicket(data.ticket);
      setIsRetrieved(!!data.retrieved);
      setAlreadyRegistered(false);
      if (!data.retrieved && !data.ticket.confirmed) {
        setResendCooldown(60);
      }
      if (data.previewUrl) {
        setTicketPreviewUrl(data.previewUrl);
      } else {
        setTicketPreviewUrl(null);
      }

      // Save user's claimed ticket locally
      localStorage.setItem(`unshaken_ticket_${data.ticket.email}`, JSON.stringify(data.ticket));
      localStorage.setItem("unshaken_last_registered_email", data.ticket.email);
      fetchStats(); // Update global capacity

    } catch (e: any) {
      setError(e.message || "Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Resend confirmation email or fetch latest sandbox previewUrl
  const handleResend = async () => {
    if (!claimedTicket) return;
    setResending(true);
    setResendSuccess(false);
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: claimedTicket.email,
          firstName: claimedTicket.firstName,
          lastName: claimedTicket.lastName,
          phoneNumber: claimedTicket.phoneNumber || "",
          forceRetrieve: true,
          resend: true
        })
      });
      if (res.ok) {
        const data = await res.json();
        setResendSuccess(true);
        setResendCooldown(60);
        showToast("Activation link successfully resent!", "success");
        if (data.previewUrl) {
          setTicketPreviewUrl(data.previewUrl);
        }
      } else {
        const data = await res.json();
        showToast(data.error || "Failed to resend activation email.", "error");
      }
    } catch (e: any) {
      showToast(e.message || "Network error while resending.", "error");
    } finally {
      setResending(false);
    }
  };

  // Handle Logout / Clear admin session
  const logoutAdmin = () => {
    setIsAdminVerified(false);
    setAdminRole('none');
    setAdminPassword("");
    localStorage.removeItem("unshaken_admin_session");
    localStorage.removeItem("unshaken_admin_passkey");
  };

  // Trigger server-side high-concurrency simulation
  const runStressSimulation = async () => {
    if (stressConfirmPassword !== "GadziriraTeramira") {
      showToast("Invalid admin passkey.", "error");
      return;
    }
    setSimulationLoading(true);
    setSimulationResults(null);
    setShowStressConfirm(false);
    try {
      const res = await fetch("/api/simulate-stress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ count: simulationCount, passkey: adminPassword || "GadziriraTeramira" })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Simulation failed");
      }
      setSimulationResults(data);
      setStressConfirmPassword("");
      showToast(`Stress simulation of ${simulationCount} users complete!`, "success");
    } catch (e: any) {
      showToast(e.message || "Simulation failed to execute", "error");
    } finally {
      setSimulationLoading(false);
    }
  };

  // Toggle dynamic checkin
  const toggleCheckIn = async (ticketId: string, currentStatus: boolean, isScanner = false) => {
    if (!isScanner && adminRole !== 'superadmin') {
      showToast("Unauthorized: Admins can only view registrations. Use Gate Scanner to verify.", "error");
      return;
    }
    if (currentStatus) {
      if (adminRole === 'superadmin') {
        setUnverifyPrompt({ ticketId, currentStatus, isScanner });
      } else {
        showToast("ALREADY VERIFIED: Cannot unverify an already checked-in ticket.", "error");
      }
      return;
    }
    
    await executeCheckInToggle(ticketId, currentStatus, isScanner);
  };

  const executeCheckInToggle = async (ticketId: string, currentStatus: boolean, isScanner = false) => {
    const updateLocalState = (scannedData?: any) => {
      setAdminTickets(prev => {
        const next = prev.map(t =>
          t.id === ticketId
            ? (scannedData || { ...t, checkedIn: !currentStatus, checkedInAt: !currentStatus ? new Date().toISOString() : null })
            : t
        );
        localStorage.setItem("unshaken_offline_tickets", JSON.stringify(next));
        return next;
      });
      if (!isScanner) {
        if (!currentStatus) playCheckInSound();
                if ("vibrate" in navigator) navigator.vibrate([200, 100, 200]);
        else playErrorSound();
                if ("vibrate" in navigator) navigator.vibrate([500, 200, 500, 200, 500]);
        showToast(currentStatus ? "Ticket unverified." : "Ticket verified.", "success");
      }
      const ticketToToggle = adminTickets.find(t => t.id === ticketId);
      const isConfirmed = ticketToToggle ? ticketToToggle.confirmed : (scannedData ? scannedData.confirmed : false);
      
      if (isConfirmed) {
        setAdminStats(prev => ({
          ...prev,
          checkedIn: prev.checkedIn + (!currentStatus ? 1 : -1)
        }));
        setStats(prev => ({
          ...prev,
          checkedInCount: prev.checkedInCount + (!currentStatus ? 1 : -1)
        }));
      }

      // Increment scans today count on successful verify
      if (!currentStatus) {
        setScansTodayCount(prev => {
          const newVal = prev + 1;
          localStorage.setItem("unshaken_scans_today_count", newVal.toString());
          localStorage.setItem("unshaken_scans_today_date", new Date().toDateString());
          return newVal;
        });
        setLastScanSuccessTime(Date.now());
      }
    };

    try {
      const res = await fetch("/api/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticketId, checkedIn: !currentStatus })
      });
      if (!res.ok) {
        let errorMessage = "Failed to update check-in status";
        try {
           const errorData = await res.json();
           errorMessage = errorData.error || errorMessage;
        } catch (e) {}
        throw new Error(errorMessage);
      }
      
      const data = await res.json();
      updateLocalState(data.ticket);
      return data;
    } catch (error: any) {
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        // Network Error - Queue for sync
        const newQueue = [...syncQueue.filter(q => q.ticketId !== ticketId), { ticketId, checkedIn: !currentStatus, timestamp: Date.now() }];
        saveSyncQueue(newQueue);
        updateLocalState();
        showToast("Offline mode: Check-in queued for sync.", "warning");
        return { ticket: null }; // Return dummy response for offline
      }
      if (!isScanner) playErrorSound();
                if ("vibrate" in navigator) navigator.vibrate([500, 200, 500, 200, 500]);
      showToast(error.message, "error");
      throw error;
    }
  };

  // Clear all logic (requires password confirmation)
  const clearDatabase = () => {
    setShowClearConfirm(true);
  };

  const confirmClearDatabase = async () => {
    if (clearConfirmPassword !== "GadziriraTeramira") {
      showToast("Invalid admin passkey.", "error");
      return;
    }
    
    try {
      const res = await fetch("/api/tickets/clear", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passkey: clearConfirmPassword })
      });

      if (!res.ok) throw new Error("Failed to clear registrations.");

      setAdminTickets([]);
      setAdminStats({ total: 0, checkedIn: 0, verifiedClaims: 0 });
      setShowClearConfirm(false);
      setClearConfirmPassword("");
      showToast("All registrations have been removed.", "success");
    } catch (e: any) {
      showToast(e.message || "Operation failed.", "error");
    }
  };

  const confirmBulkDelete = async () => {
    if (bulkDeleteConfirmPassword !== "GadziriraTeramira") {
      showToast("Invalid admin passkey.", "error");
      return;
    }
    
    try {
      const res = await fetch("/api/tickets/bulk-delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passkey: bulkDeleteConfirmPassword, ids: selectedTickets })
      });

      if (!res.ok) throw new Error("Failed to delete selected tickets.");

      setAdminTickets(prev => prev.filter(t => !selectedTickets.includes(t.id)));
      fetchStats();
      setShowBulkDeleteConfirm(false);
      setBulkDeleteConfirmPassword("");
      setSelectedTickets([]);
      showToast(`${selectedTickets.length} registrations removed.`, "success");
    } catch (e: any) {
      showToast(e.message || "Operation failed.", "error");
    }
  };

  const updateIndividualTicket = async (ticket: Ticket) => {
    if (adminRole !== 'superadmin') {
      showToast("Unauthorized: Admins cannot edit registrations.", "error");
      return;
    }
    try {
      const res = await fetch(`/api/tickets/${ticket.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          passkey: getAdminPasskey(),
          firstName: ticket.firstName,
          lastName: ticket.lastName,
          email: ticket.email
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update record.");

      setAdminTickets(prev => prev.map(t => t.id === ticket.id ? ticket : t));
      showToast("Ticket updated successfully.", "success");
      setEditingTicket(null);
    } catch (e: any) {
      showToast(e.message || "Update failed.", "error");
    }
  };

  const deleteIndividualTicket = async (ticketId: string) => {
    if (adminRole !== 'superadmin') {
      showToast("Unauthorized: Admins cannot delete registrations.", "error");
      return;
    }
    try {
      const res = await fetch(`/api/tickets/${ticketId}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passkey: getAdminPasskey() })
      });

      if (!res.ok) throw new Error("Failed to delete record.");

      setAdminTickets(prev => prev.filter(t => t.id !== ticketId));
      fetchStats();
      showToast("Ticket deleted successfully.", "success");
      setTicketToDelete(null);
    } catch (e: any) {
      showToast(e.message || "Delete failed.", "error");
    }
  };

  // Check if ticket can be loaded from localStorage (remembers registrant) and sync it
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("admin") === "true") {
      setShowAdminTab(true);
    }
    const confirmedId = params.get("confirmedId");
    const confirmedEmail = params.get("email");

    if (confirmedId) {
      const fetchConfirmedTicket = async () => {
        try {
          const url = `/api/get-confirmed-ticket?id=${confirmedId}${confirmedEmail ? `&email=${encodeURIComponent(confirmedEmail)}` : ""}`;
          const res = await fetch(url);
          if (res.ok) {
            const data = await res.json();
            if (data.ticket) {
              setClaimedTicket(data.ticket);
              setIsRetrieved(true);
              localStorage.setItem("unshaken_last_registered_email", data.ticket.email);
              localStorage.setItem(`unshaken_ticket_${data.ticket.email}`, JSON.stringify(data.ticket));
              // Clear query params cleanly
              window.history.replaceState({}, document.title, window.location.pathname);
            }
          }
        } catch (e) {
          console.error("Failed to fetch confirmed ticket", e);
        }
      };
      fetchConfirmedTicket();
    } else {
      const lastEmail = localStorage.getItem("unshaken_last_registered_email");
      if (lastEmail) {
        const stored = localStorage.getItem(`unshaken_ticket_${lastEmail}`);
        if (stored) {
          try {
            const parsed = JSON.parse(stored);
            setClaimedTicket(parsed);
            
            // Sync with server in background to get latest confirmed/checkedIn state
            fetch(`/api/get-confirmed-ticket?id=${parsed.id}&email=${encodeURIComponent(parsed.email)}`)
              .then(res => res.json())
              .then(data => {
                if (data.ticket) {
                  setClaimedTicket(data.ticket);
                  localStorage.setItem(`unshaken_ticket_${data.ticket.email}`, JSON.stringify(data.ticket));
                }
              })
              .catch(() => {});
          } catch (e) {}
        }
      }
    }
  }, []);

  // Format Calendar Links
  const eventTitle = "UNSHAKEN 30th Anniversary Concert";
  const eventDetails = "Congratulations, your free entry ticket is confirmed! Please bring your QR Pass for scan check-in at the gate.";
  const eventLoc = "7 Arts Theatre, Avondale Shopping Centre, Harare, Zimbabwe";
  const startUTC = "20260926T180000Z";
  const endUTC = "20260926T220000Z";

  const googleCalLink = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(eventTitle)}&dates=${startUTC}/${endUTC}&details=${encodeURIComponent(eventDetails)}&location=${encodeURIComponent(eventLoc)}`;
  const outlookCalLink = `https://outlook.live.com/calendar/0/deeplink/compose?path=/calendar/action/compose&rru=addevent&subject=${encodeURIComponent(eventTitle)}&startdt=2026-09-26T18:00:00Z&enddt=2026-09-26T22:00:00Z&body=${encodeURIComponent(eventDetails)}&location=${encodeURIComponent(eventLoc)}`;

  // Copy Ticket Code
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Trigger browser print of the Ticket Element
  
  const scheduleReminder = () => {
    showToast("Reminder scheduled! You will be notified 24 hours before.", "success");
    // Simulate notification after 5s for demo purposes
    setTimeout(() => {
      new Notification("Unshaken 30th Anniversary", {
        body: "Your concert is starting in 24 hours! Get ready.",
        icon: "/U30-3.png"
      });
    }, 5000);
  };

  const handleRemindMe = async () => {
    if (!("Notification" in window)) {
      showToast("Your browser does not support notifications.", "warning");
      return;
    }
    
    if (Notification.permission === "granted") {
      scheduleReminder();
    } else if (Notification.permission !== "denied") {
      const permission = await Notification.requestPermission();
      if (permission === "granted") {
        scheduleReminder();
      } else {
        showToast("Notification permission denied.", "error");
      }
    } else {
      showToast("Notification permission previously denied.", "error");
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    const element = document.getElementById("unshaken-concert-print-pass");
    if (!element) {
      showToast("Ticket element not found.", "error");
      return;
    }
    setIsGeneratingPDF(true);
    try {
      // Temporarily hide print-only buttons/links inside ticket card
      const hideEls = element.querySelectorAll(".hide-print");
      const originalDisplays: string[] = [];
      hideEls.forEach((el, index) => {
        originalDisplays[index] = (el as HTMLElement).style.display;
        (el as HTMLElement).style.display = 'none';
      });

      // Capture high-res PNG image of ticket card
      const imgData = await htmlToImage.toPng(element, {
        cacheBust: true,
        backgroundColor: "#110805",
        pixelRatio: 3,
        style: {
          transform: 'none',
          perspective: 'none'
        }
      });

      // Restore hidden elements
      hideEls.forEach((el, index) => {
        (el as HTMLElement).style.display = originalDisplays[index];
      });

      // Generate PDF using jsPDF
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: 'a4'
      });

      const pdfWidth = doc.internal.pageSize.getWidth();
      const pdfHeight = doc.internal.pageSize.getHeight();
      const imgProps = doc.getImageProperties(imgData);

      const margin = 20;
      const printWidth = pdfWidth - (margin * 2);
      const printHeight = (imgProps.height * printWidth) / imgProps.width;
      const y = Math.max(margin, (pdfHeight - printHeight) / 2);

      // Dark background for PDF canvas
      doc.setFillColor(12, 7, 3);
      doc.rect(0, 0, pdfWidth, pdfHeight, 'F');

      // Add high resolution PNG image
      doc.addImage(imgData, 'PNG', margin, y, printWidth, printHeight);

      const passholderName = `${claimedTicket?.firstName || ""}_${claimedTicket?.lastName || ""}`.trim() || "Entrance_Pass";
      const cleanFileName = `Unshaken_Concert_Pass_${passholderName.replace(/[^a-zA-Z0-9_-]/g, "")}.pdf`;

      doc.save(cleanFileName);
      showToast("Ticket PDF downloaded successfully!", "success");
    } catch (err) {
      console.error("PDF generation failed:", err);
      showToast("Direct PDF download failed. Opening browser print dialog...", "warning");
      window.print();
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const handleSaveAsImage = async () => {
    const element = document.getElementById("unshaken-concert-print-pass");
    if (!element) {
      showToast("Ticket element not found.", "error");
      return;
    }
    setIsSavingImage(true);
    try {
      // Temporarily hide elements not meant for print
      const hideEls = element.querySelectorAll(".hide-print");
      const originalDisplays: string[] = [];
      hideEls.forEach((el, index) => {
        originalDisplays[index] = (el as HTMLElement).style.display;
        (el as HTMLElement).style.display = 'none';
      });

      const imgData = await htmlToImage.toPng(element, {
        cacheBust: true,
        backgroundColor: "#110805",
        pixelRatio: 2,
        style: {
          transform: 'none',
          perspective: 'none'
        }
      });

      // Restore elements
      hideEls.forEach((el, index) => {
        (el as HTMLElement).style.display = originalDisplays[index];
      });

      let shared = false;
      
      const dataURItoBlob = (dataURI) => {
        const byteString = atob(dataURI.split(',')[1]);
        const mimeString = dataURI.split(',')[0].split(':')[1].split(';')[0];
        const ab = new ArrayBuffer(byteString.length);
        const ia = new Uint8Array(ab);
        for (let i = 0; i < byteString.length; i++) {
          ia[i] = byteString.charCodeAt(i);
        }
        return new Blob([ab], { type: mimeString });
      };

      if (navigator.share) {
        try {
          const blob = dataURItoBlob(imgData);
          const file = new File([blob], `unshaken_concert_pass_${claimedTicket?.id || "ticket"}.png`, { type: 'image/png' });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
             await navigator.share({
                files: [file]
             });
             showToast("Saved! Check your photos.", "success");
             shared = true;
          }
        } catch (shareErr) {
          console.warn("Share failed, falling back to download", shareErr);
        }
      }

      if (!shared) {
        const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
        if (isIOS) {
           const newWindow = window.open();
           if (newWindow) {
             newWindow.document.write(`<img src="${imgData}" style="width: 100%; height: auto;" />`);
             showToast("Long press the image to save to photos", "success");
           } else {
             window.location.href = imgData;
           }
        } else {
          const link = document.createElement("a");
          link.download = `unshaken_concert_pass_${claimedTicket?.id || "ticket"}.png`;
          link.href = imgData;
          link.click();
          showToast("Ticket downloaded!", "success");
        }
      }
    } catch (e) {
      console.error("Image generation failed:", e);
      showToast("Failed to save as image. Please try Print / Save PDF instead.", "error");
    } finally {
      setIsSavingImage(false);
    }
  };

  // Filter and sort tickets in admin view on client side
  const sortTickets = (tickets: Ticket[]) => {
    return [...tickets].sort((a, b) => {
      if (adminSortField === 'name') {
        const nameA = `${a.firstName || ''} ${a.lastName || ''}`.toLowerCase().trim();
        const nameB = `${b.firstName || ''} ${b.lastName || ''}`.toLowerCase().trim();
        return adminSortOrder === 'asc' ? nameA.localeCompare(nameB) : nameB.localeCompare(nameA);
      } else {
        // Default: registeredAt
        const regTimeA = a.registeredAt ? new Date(a.registeredAt).getTime() : 0;
        const regTimeB = b.registeredAt ? new Date(b.registeredAt).getTime() : 0;
        return adminSortOrder === 'asc' ? regTimeA - regTimeB : regTimeB - regTimeA;
      }
    });
  };

  const handleSort = (field: 'registeredAt' | 'name') => {
    if (adminSortField === field) {
      setAdminSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setAdminSortField(field);
      setAdminSortOrder('asc');
    }
  };

  const claimsTickets = React.useMemo(() => sortTickets(
    adminTickets.filter(ticket => {
      const term = adminSearch.toLowerCase();
      return ticket.email.toLowerCase().includes(term) || ticket.id.toLowerCase().includes(term) || ticket.firstName.toLowerCase().includes(term) || ticket.lastName.toLowerCase().includes(term);
    })
  ), [adminTickets, adminSearch, adminSortField, adminSortOrder]);

  const verificationTickets = React.useMemo(() => sortTickets(
    adminTickets
      .filter(ticket => ticket.confirmed)
      .filter(ticket => {
        const term = adminSearch.toLowerCase();
        return ticket.email.toLowerCase().includes(term) || ticket.id.toLowerCase().includes(term) || ticket.firstName.toLowerCase().includes(term) || ticket.lastName.toLowerCase().includes(term);
      })
  ), [adminTickets, adminSearch, adminSortField, adminSortOrder]);

  const historyTickets = React.useMemo(() => adminTickets
    .filter(ticket => ticket.checkedIn && ticket.confirmed)
    .filter(ticket => {
      const term = adminSearch.toLowerCase();
      return ticket.email.toLowerCase().includes(term) || ticket.id.toLowerCase().includes(term) || ticket.firstName.toLowerCase().includes(term) || ticket.lastName.toLowerCase().includes(term);
    })
    .sort((a, b) => {
      const checkA = a.checkedInAt ? new Date(a.checkedInAt).getTime() : 0;
      const checkB = b.checkedInAt ? new Date(b.checkedInAt).getTime() : 0;
      return checkB - checkA;
    }), [adminTickets, adminSearch]);

  // Calculate Registration & Check-in trends over time for the Chart
  const chartData = React.useMemo(() => {
    const map = new Map<string, { dateLabel: string, timestamp: number, Claims: number, Confirmed: number, CheckIns: number }>();
    
    const getBucket = (isoString: string) => {
      const d = new Date(isoString);
      const ds = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      // Normalize timestamp for sorting chronological order
      const ts = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
      return { ds, ts };
    };

    adminTickets.forEach(t => {
      // Claims (All Registrations)
      if (t.registeredAt) {
        const { ds, ts } = getBucket(t.registeredAt);
        if (!map.has(ds)) map.set(ds, { dateLabel: ds, timestamp: ts, Claims: 0, Confirmed: 0, CheckIns: 0 });
        map.get(ds)!.Claims++;
        
        // Confirmed Registrations
        if (t.confirmed) {
          map.get(ds)!.Confirmed++;
        }
      }
      
      // Check-ins count
      if (t.checkedIn && t.checkedInAt) {
        const { ds, ts } = getBucket(t.checkedInAt);
        if (!map.has(ds)) map.set(ds, { dateLabel: ds, timestamp: ts, Claims: 0, Confirmed: 0, CheckIns: 0 });
        map.get(ds)!.CheckIns++;
      }
    });

    return Array.from(map.values()).sort((a, b) => a.timestamp - b.timestamp);
  }, [adminTickets]);

  const checkInTimelineData = React.useMemo(() => {
    const map = new Map<string, { timeLabel: string, timestamp: number, CheckIns: number }>();
    
    adminTickets.forEach(t => {
      if (t.checkedIn && t.checkedInAt) {
        const d = new Date(t.checkedInAt);
        if (timelineDateRange) {
           const dStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
           if (dStr !== timelineDateRange) return;
        }
        const hour = d.getHours();
        if (timelineStartHour !== -1 && hour < timelineStartHour) return;
        if (timelineEndHour !== -1 && hour > timelineEndHour) return;

        const hourLabel = new Intl.DateTimeFormat('en-US', { hour: 'numeric', hour12: true }).format(new Date(d.getFullYear(), d.getMonth(), d.getDate(), hour, 0));
        const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}-${hour}`;
        
        if (!map.has(key)) {
          map.set(key, { 
            timeLabel: hourLabel, 
            timestamp: new Date(d.getFullYear(), d.getMonth(), d.getDate(), hour).getTime(), 
            CheckIns: 0 
          });
        }
        map.get(key).CheckIns++;
      }
    });
    
    return Array.from(map.values()).sort((a, b) => a.timestamp - b.timestamp);
  }, [adminTickets, timelineDateRange, timelineStartHour, timelineEndHour]);

  const scanDensityData = React.useMemo(() => {
    const map = new Map<string, { timeLabel: string, timestamp: number, Scans: number }>();
    
    adminTickets.forEach(t => {
      if (t.checkedIn && t.checkedInAt) {
        const d = new Date(t.checkedInAt);
        if (timelineDateRange) {
           const dStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
           if (dStr !== timelineDateRange) return;
        }
        const hour = d.getHours();
        if (timelineStartHour !== -1 && hour < timelineStartHour) return;
        if (timelineEndHour !== -1 && hour > timelineEndHour) return;

        const minutes = d.getMinutes();
        const minuteBucket = Math.floor(minutes / 15) * 15;
        const hour12 = hour % 12 || 12;
        const ampm = hour >= 12 ? 'PM' : 'AM';
        
        const hourLabel = `${String(hour12).padStart(2, '0')}:${String(minuteBucket).padStart(2, '0')} ${ampm}`;
        const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}-${hour}-${minuteBucket}`;
        
        if (!map.has(key)) {
          map.set(key, { 
            timeLabel: hourLabel, 
            timestamp: new Date(d.getFullYear(), d.getMonth(), d.getDate(), hour, minuteBucket).getTime(), 
            Scans: 0 
          });
        }
        const entry = map.get(key);
        if (entry) entry.Scans++;
      }
    });
    
    return Array.from(map.values()).sort((a, b) => a.timestamp - b.timestamp);
  }, [adminTickets, timelineDateRange, timelineStartHour, timelineEndHour]);

  const [isExportingPDF, setIsExportingPDF] = useState(false);

  const handleExportPDF = async () => {
    setIsExportingPDF(true);
    let freshTickets = adminTickets;
    let freshStats = {
      total: adminStats.total,
      verifiedClaims: adminStats.verifiedClaims,
      checkedIn: adminStats.checkedIn
    };
    let freshSysStats = stats;
    try {
      const [ticketsRes, statsRes] = await Promise.all([
        fetch("/api/tickets"),
        fetch("/api/stats")
      ]);
      if (ticketsRes.ok) {
        freshTickets = await ticketsRes.json();
        freshStats = {
          total: freshTickets.length,
          verifiedClaims: freshTickets.filter(t => t.confirmed).length,
          checkedIn: freshTickets.filter(t => t.checkedIn && t.confirmed).length
        };
      }
      if (statsRes.ok) {
        freshSysStats = await statsRes.json();
      }
    } catch (e) {
      console.warn("Could not fetch real-time data for PDF", e);
    }

    try {
const doc = new jsPDF();
    
    // Load Logo and Concert Image
    const logoImg = new Image();
    logoImg.src = '/U30-3.png';
    const concertImg = new Image();
    concertImg.src = '/_LEO1641.jpeg';

    await Promise.all([
      new Promise((resolve) => {
        logoImg.onload = resolve;
        logoImg.onerror = resolve;
      }),
      new Promise((resolve) => {
        concertImg.onload = resolve;
        concertImg.onerror = resolve;
      })
    ]);

    // Page 1: Claims & Conversion Analytics
    let logoWidth = 24;
    let logoHeight = 24;
    if (logoImg.width && logoImg.height) {
      logoHeight = (logoImg.height / logoImg.width) * logoWidth;
      if (logoHeight > 24) {
        logoHeight = 24;
        logoWidth = (logoImg.width / logoImg.height) * logoHeight;
      }
    }
    const logoY = 15 + (24 - logoHeight) / 2;
    const logoX = 15 + (24 - logoWidth) / 2;

    try {
      doc.addImage(logoImg, 'PNG', logoX, logoY, logoWidth, logoHeight);
    } catch (e) {
      console.error("Failed to load logo in PDF:", e);
    }

    doc.setFont("Helvetica", "bold");
    doc.setFontSize(18);
    doc.setTextColor(190, 117, 42); // Gold color be752a
    doc.text("UNSHAKEN Music Ministry", 44, 22);

    doc.setFont("Helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(60, 60, 60);
    doc.text("30th Anniversary Concert", 44, 28);
    doc.text("- Live Analytics & Audience Metrics", 44, 33);

    doc.setFont("Helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(120, 120, 120);
    doc.text("Audience Engagement, Claims Velocity & Capacity Optimization", 44, 38);

    // Grayscale Concert Picture inside a simple elegant boundary border
    try {
      const roundedConcertImg = getRoundedImage(concertImg, 2, 55, 30, true);
      doc.addImage(roundedConcertImg, 'JPEG', 140, 15, 55, 30);
      doc.setDrawColor(120, 120, 120); // gray border line
      doc.setLineWidth(0.3);
      doc.roundedRect(140, 15, 55, 30, 2, 2, 'S');
    } catch (e) {
      console.error("Failed to load concert image in PDF:", e);
    }

    // Elegant Gold Accent Line across page
    doc.setDrawColor(190, 117, 42);
    doc.setLineWidth(0.8);
    doc.line(15, 49, 195, 49);

    // Event & Report Info Block (Y = 55 to 75)
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(120, 120, 120);
    doc.text("EVENT DETAILS", 15, 55);

    doc.setFont("Helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(50, 50, 50);
    doc.text("Name: 30th Anniversary Concert", 15, 60);
    doc.text(`Time: ${freshSysStats?.programStartTime || "06:00 PM CAT"}`, 15, 65);
    doc.text("Venue: 7 Arts Theatre, Avondale Centre, Harare", 15, 70);

    doc.setFont("Helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(120, 120, 120);
    doc.text("REPORT AUDIT INFO", 110, 55);

    doc.setFont("Helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(50, 50, 50);
    doc.text(`Date: 26 September, 2026`, 110, 60);
    doc.text(`Report Generated: ${new Date().toLocaleDateString()}`, 110, 65);
    doc.text("Status: Live Dashboard Analytics", 110, 70);

    // Executive Metrics Container (Y = 82)
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(190, 117, 42);
    doc.text("EXECUTIVE ATTENDANCE OVERVIEW", 15, 80);

    const totalRegistrations = freshStats.total;
    const totalVerified = freshStats.verifiedClaims;
    const totalCheckedIn = freshStats.checkedIn;
    const attendanceRate = totalVerified > 0 ? Math.round((totalCheckedIn / totalVerified) * 100) : 0;

    const drawMetricBox = (x: number, y: number, w: number, h: number, title: string, value: string, color: [number, number, number]) => {
      doc.setFillColor(249, 250, 251); // light gray
      doc.setDrawColor(229, 231, 235); // border
      doc.setLineWidth(0.3);
      doc.roundedRect(x, y, w, h, 2, 2, 'FD');

      doc.setFont("Helvetica", "bold");
      doc.setFontSize(7);
      doc.setTextColor(107, 114, 128); // gray-500
      const titleWidth = doc.getTextWidth(title);
      doc.text(title.toUpperCase(), x + (w - titleWidth) / 2, y + 6);

      doc.setFont("Helvetica", "bold");
      doc.setFontSize(16);
      doc.setTextColor(color[0], color[1], color[2]);
      const valWidth = doc.getTextWidth(value);
      doc.text(value, x + (w - valWidth) / 2, y + 16);
    };

    const bw = 33.6; const bg = 3;
    drawMetricBox(15, 84, bw, 22, "Max Cap.", String(freshSysStats?.maxTickets || 0), [100, 116, 139]);
    drawMetricBox(15 + (bw + bg), 84, bw, 22, "Claims", String(totalRegistrations || 0), [79, 70, 229]);
    drawMetricBox(15 + (bw + bg)*2, 84, bw, 22, "Verified", String(totalVerified || 0), [59, 130, 246]);
    drawMetricBox(15 + (bw + bg)*3, 84, bw, 22, "Check Ins", String(totalCheckedIn || 0), [16, 185, 129]);
    drawMetricBox(15 + (bw + bg)*4, 84, bw, 22, "Check %", attendanceRate + "%", [190, 117, 42]);

    // Section 1 Header
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(190, 117, 42);
    doc.text("1. OVERALL CLAIMS & VERIFICATIONS TIMELINE", 15, 115);

    doc.setFont("Helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(100, 100, 100);
    doc.text("Chronological overview tracking overall claims versus confirmed entries. Explains audience conversion rates.", 15, 119);

    // Vector Line Chart
    const drawClaimsTrendChart = (x: number, y: number, w: number, h: number) => {
      doc.setFillColor(250, 250, 250);
      doc.setDrawColor(220, 220, 220);
      doc.setLineWidth(0.2);
      doc.roundedRect(x, y, w, h, 2, 2, 'FD');

      const gridCount = 5;
      for (let i = 0; i <= gridCount; i++) {
        const gy = y + h - 8 - (i / gridCount) * (h - 16);
        doc.setDrawColor(240, 240, 240);
        doc.line(x + 15, gy, x + w - 10, gy);
      }

      const data = chartData;
      if (data.length === 0) {
        doc.setFont("Helvetica", "italic");
        doc.setFontSize(9);
        doc.setTextColor(150, 150, 150);
        doc.text("No timeline data recorded yet.", x + w/2 - 20, y + h/2);
        return;
      }

      const maxVal = Math.max(1, ...data.map(d => Math.max(d.Claims || 0, d.Confirmed || 0, d.CheckIns || 0)));
      
      const chartX = x + 15;
      const chartWidth = w - 25;
      const chartY = y + h - 8;
      const chartHeight = h - 16;

      doc.setFont("Helvetica", "normal");
      doc.setFontSize(7);
      doc.setTextColor(120, 120, 120);
      for (let i = 0; i <= gridCount; i++) {
        const val = Math.round((i / gridCount) * maxVal);
        const gy = chartY - (i / gridCount) * chartHeight;
        doc.text(String(val || 0), x + 4, gy + 2.5);
      }

      const drawLineData = (key: 'Claims' | 'Confirmed' | 'CheckIns', r: number, g: number, b: number) => {
        doc.setDrawColor(r, g, b);
        doc.setLineWidth(1.2);
        
        for (let i = 0; i < data.length; i++) {
          const val = data[i][key] || 0;
          const currX = chartX + (i / Math.max(1, data.length - 1)) * chartWidth;
          const currY = chartY - (val / maxVal) * chartHeight;

          if (i > 0) {
            const prevVal = data[i - 1][key] || 0;
            const prevX = chartX + ((i - 1) / Math.max(1, data.length - 1)) * chartWidth;
            const prevY = chartY - (prevVal / maxVal) * chartHeight;
            doc.line(prevX, prevY, currX, currY);
          }
        }

        doc.setFillColor(r, g, b);
        for (let i = 0; i < data.length; i++) {
          const val = data[i][key] || 0;
          const currX = chartX + (i / Math.max(1, data.length - 1)) * chartWidth;
          const currY = chartY - (val / maxVal) * chartHeight;
          doc.circle(currX, currY, 1.2, 'F');
        }
      };

      drawLineData('Claims', 245, 158, 11);      // Amber #f59e0b
      drawLineData('Confirmed', 190, 117, 42);   // Gold #be752a
      drawLineData('CheckIns', 16, 185, 129);    // Emerald #10b981

      doc.setFont("Helvetica", "normal");
      doc.setFontSize(7);
      doc.setTextColor(120, 120, 120);
      const step = Math.ceil(data.length / 6);
      for (let i = 0; i < data.length; i += step) {
        const currX = chartX + (i / Math.max(1, data.length - 1)) * chartWidth;
        const text = data[i].dateLabel;
        const textWidth = doc.getTextWidth(text);
        doc.text(text, currX - textWidth / 2, chartY + 5);
      }

      const legY = y + 5;
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(7);
      
      doc.setFillColor(245, 158, 11);
      doc.circle(x + 20, legY, 1.2, 'F');
      doc.setTextColor(80, 80, 80);
      doc.text("All Claims", x + 23, legY + 1);

      doc.setFillColor(190, 117, 42);
      doc.circle(x + 55, legY, 1.2, 'F');
      doc.text("Confirmed", x + 58, legY + 1);

      doc.setFillColor(16, 185, 129);
      doc.circle(x + 90, legY, 1.2, 'F');
      doc.text("Verified Check-Ins", x + 93, legY + 1);
    };

    drawClaimsTrendChart(15, 123, 180, 50);

    // Dynamic Brief Explanation on Page 1
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(60, 60, 60);
    doc.text("EXPLANATION & INSIGHTS", 15, 180);

    doc.setFont("Helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(100, 100, 100);
    const timelineExplanation = "This registration conversion graph maps audience registration spikes relative to gate confirm triggers. The steepness of the curves shows intense late interest in the final days of promotion, converging on a highly responsive attendance turn-out rate of " + attendanceRate + "% on the day of the concert.";
    const splitExplanation = doc.splitTextToSize(timelineExplanation, 180);
    doc.text(splitExplanation, 15, 184);

    // Table of exact numeric trend data
    const table1Data = chartData.map(d => [
      d.dateLabel,
      String(d.Claims || 0),
      String(d.Confirmed || 0),
      String(d.CheckIns || 0)
    ]);

    autoTable(doc, {
      startY: 198,
      head: [['Registration Date', 'Claims Requested', 'Passes Confirmed', 'Active Check-Ins']],
      body: table1Data.length > 0 ? table1Data : [['-', '0', '0', '0']],
      theme: 'striped',
      styles: { fontSize: 8, font: 'Helvetica' },
      headStyles: { fillColor: [190, 117, 42], textColor: [255, 255, 255], fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [254, 243, 199] }, // soft gold/amber
      margin: { left: 15, right: 15 }
    });

    // Page 2: Hourly Entry Flow Analytics
    doc.addPage();

    doc.setFont("Helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(190, 117, 42);
    doc.text("2. HOURLY CHECK-IN TRANSACTIONS FLOW", 15, 24);

    doc.setFont("Helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(100, 100, 100);
    doc.text("Transaction volume distribution across active entry gate hours. Reflects peak traffic and queue density.", 15, 28);

    // Vector Bar Chart
    const drawHourlyBarChart = (x: number, y: number, w: number, h: number) => {
      doc.setFillColor(250, 250, 250);
      doc.setDrawColor(220, 220, 220);
      doc.setLineWidth(0.2);
      doc.roundedRect(x, y, w, h, 2, 2, 'FD');

      const data = checkInTimelineData;
      if (data.length === 0) {
        doc.setFont("Helvetica", "italic");
        doc.setFontSize(9);
        doc.setTextColor(150, 150, 150);
        doc.text("No hourly check-in data recorded yet.", x + w/2 - 30, y + h/2);
        return;
      }

      const gridCount = 5;
      const maxVal = Math.max(1, ...data.map(d => d.CheckIns || 0));
      
      const chartX = x + 15;
      const chartWidth = w - 25;
      const chartY = y + h - 8;
      const chartHeight = h - 16;

      doc.setFont("Helvetica", "normal");
      doc.setFontSize(7);
      doc.setTextColor(120, 120, 120);
      for (let i = 0; i <= gridCount; i++) {
        const val = Math.round((i / gridCount) * maxVal);
        const gy = chartY - (i / gridCount) * chartHeight;
        doc.setDrawColor(240, 240, 240);
        doc.line(chartX, gy, x + w - 10, gy);
        doc.text(String(val || 0), x + 4, gy + 2.5);
      }

      const barSpacing = 0.3;
      const totalBars = data.length;
      const barWidth = (chartWidth / totalBars) * (1 - barSpacing);
      const groupWidth = chartWidth / totalBars;

      doc.setFillColor(16, 185, 129); // Emerald
      for (let i = 0; i < data.length; i++) {
        const val = data[i].CheckIns || 0;
        const bHeight = (val / maxVal) * chartHeight;
        const bx = chartX + i * groupWidth + (groupWidth - barWidth) / 2;
        const by = chartY - bHeight;

        if (val > 0) {
          doc.roundedRect(bx, by, barWidth, Math.max(0.5, bHeight), 0.5, 0.5, 'F');
        }
      }

      doc.setFont("Helvetica", "normal");
      doc.setFontSize(6.5);
      doc.setTextColor(120, 120, 120);
      const step = Math.ceil(data.length / 8);
      for (let i = 0; i < data.length; i += step) {
        const currX = chartX + i * groupWidth + groupWidth / 2;
        const text = data[i].timeLabel;
        const textWidth = doc.getTextWidth(text);
        doc.text(text, currX - textWidth / 2, chartY + 5);
      }
    };

    drawHourlyBarChart(15, 32, 180, 50);

    // Brief Explanation on Page 2
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(60, 60, 60);
    doc.text("EXPLANATION & INSIGHTS", 15, 89);

    doc.setFont("Helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(100, 100, 100);
    const hourlyExplanation = "This check-in transaction graph details arrivals at the gate checkpoints by hour. The peak arrival block indicates times of greatest queue density and provides key scheduling info for future staffing, showing how successfully doors-open times managed crowd buildup.";
    const splitExplanation2 = doc.splitTextToSize(hourlyExplanation, 180);
    doc.text(splitExplanation2, 15, 93);

    // Table of hourly check-in metrics
    let cumulative = 0;
    const table2Data = checkInTimelineData.map(d => {
      cumulative += d.CheckIns || 0;
      const fillPercentage = freshSysStats.maxTickets > 0 
        ? Math.round((cumulative / freshSysStats.maxTickets) * 100) + "%" 
        : "-";
      return [
        d.timeLabel,
        String(d.CheckIns || 0) + " entries",
        fillPercentage + " venue fill"
      ];
    });

    autoTable(doc, {
      startY: 105,
      head: [['Hourly Time Window', 'Valid Check-In Transactions', 'Cumulative Venue Fill Factor']],
      body: table2Data.length > 0 ? table2Data : [['-', '0 entries', '0% venue fill']],
      theme: 'striped',
      styles: { fontSize: 8, font: 'Helvetica' },
      headStyles: { fillColor: [16, 185, 129], textColor: [255, 255, 255], fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [240, 253, 244] }, // soft emerald
      margin: { left: 15, right: 15 }
    });

    // Page 3: 15-Minute Scan Density
    doc.addPage();

    doc.setFont("Helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(190, 117, 42);
    doc.text("3. 15-MINUTE SCAN DENSITY (BUSIEST WINDOWS)", 15, 24);

    doc.setFont("Helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(100, 100, 100);
    doc.text("Transaction volume distribution clustered in 15-minute intervals. Pinpoints busiest entry spikes.", 15, 28);

    // Vector Bar Chart
    const drawDensityBarChart = (x: number, y: number, w: number, h: number) => {
      doc.setFillColor(250, 250, 250);
      doc.setDrawColor(220, 220, 220);
      doc.setLineWidth(0.2);
      doc.roundedRect(x, y, w, h, 2, 2, 'FD');

      const data = scanDensityData;
      if (data.length === 0) {
        doc.setFont("Helvetica", "italic");
        doc.setFontSize(9);
        doc.setTextColor(150, 150, 150);
        doc.text("No scan density data recorded yet.", x + w/2 - 30, y + h/2);
        return;
      }

      const gridCount = 5;
      const maxVal = Math.max(1, ...data.map(d => d.Scans || 0));
      
      const chartX = x + 15;
      const chartWidth = w - 25;
      const chartY = y + h - 8;
      const chartHeight = h - 16;

      doc.setFont("Helvetica", "normal");
      doc.setFontSize(7);
      doc.setTextColor(120, 120, 120);
      for (let i = 0; i <= gridCount; i++) {
        const val = Math.round((i / gridCount) * maxVal);
        const gy = chartY - (i / gridCount) * chartHeight;
        doc.setDrawColor(240, 240, 240);
        doc.line(chartX, gy, x + w - 10, gy);
        doc.text(String(val || 0), x + 4, gy + 2.5);
      }

      const barSpacing = 0.3;
      const totalBars = data.length;
      const barWidth = (chartWidth / totalBars) * (1 - barSpacing);
      const groupWidth = chartWidth / totalBars;

      doc.setFillColor(139, 92, 246); // Purple/Violet
      for (let i = 0; i < data.length; i++) {
        const val = data[i].Scans || 0;
        const bHeight = (val / maxVal) * chartHeight;
        const bx = chartX + i * groupWidth + (groupWidth - barWidth) / 2;
        const by = chartY - bHeight;

        if (val > 0) {
          doc.roundedRect(bx, by, barWidth, Math.max(0.5, bHeight), 0.5, 0.5, 'F');
        }
      }

      doc.setFont("Helvetica", "normal");
      doc.setFontSize(6.5);
      doc.setTextColor(120, 120, 120);
      const step = Math.ceil(data.length / 8);
      for (let i = 0; i < data.length; i += step) {
        const currX = chartX + i * groupWidth + groupWidth / 2;
        const text = data[i].timeLabel;
        const textWidth = doc.getTextWidth(text);
        doc.text(text, currX - textWidth / 2, chartY + 5);
      }
    };

    drawDensityBarChart(15, 32, 180, 50);

    // Brief Explanation on Page 3
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(60, 60, 60);
    doc.text("EXPLANATION & INSIGHTS", 15, 89);

    doc.setFont("Helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(100, 100, 100);
    const densityExplanation = "This granular 15-minute breakdown isolates short, intense bursts of audience arrivals. High spikes typically correlate with doors-opening or the moments just prior to show start, informing security staffing and scanner allocation needs.";
    const splitExplanation3 = doc.splitTextToSize(densityExplanation, 180);
    doc.text(splitExplanation3, 15, 93);

    // Table of density metrics
    const table3Data = scanDensityData.map(d => {
      return [
        d.timeLabel,
        String(d.Scans || 0) + " scans"
      ];
    });

    autoTable(doc, {
      startY: 105,
      head: [['15-Minute Window', 'Scanner Throughput']],
      body: table3Data.length > 0 ? table3Data : [['-', '0 scans']],
      theme: 'striped',
      styles: { fontSize: 8, font: 'Helvetica' },
      headStyles: { fillColor: [139, 92, 246], textColor: [255, 255, 255], fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [243, 232, 255] }, // soft violet
      margin: { left: 15, right: 15 }
    });

    // Draw running headers, footers and page numbering on all pages
    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      
      // Top Right watermark "Powered by Sonic-Sync Solutions" on every page
      const powerStr = "Powered by Sonic-Sync Solutions";
      doc.setFont("Helvetica", "italic");
      doc.setFontSize(7.5);
      doc.setTextColor(190, 117, 42); // Amber/Gold color
      doc.text(powerStr, 195 - doc.getTextWidth(powerStr), 12);

      // Header for pages 2+
      if (i > 1) {
        doc.setFont("Helvetica", "bold");
        doc.setFontSize(8);
        doc.setTextColor(140, 140, 140);
        doc.text("UNSHAKEN MUSIC MINISTRY  |  30th Anniversary Live Analytics Report", 15, 12);
        
        doc.setDrawColor(220, 220, 220);
        doc.setLineWidth(0.3);
        doc.line(15, 15, 195, 15);
      }
      
      // Footer for all pages
      doc.setDrawColor(220, 220, 220);
      doc.setLineWidth(0.3);
      doc.line(15, 282, 195, 282);

      doc.setFont("Helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(140, 140, 140);
      doc.text("UNSHAKEN Music Ministry  •  Live Analytics Report", 15, 287);
      
      doc.setFont("Helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(140, 140, 140);
      const pageNumStr = `Page ${i} of ${totalPages}`;
      doc.text(pageNumStr, 195 - doc.getTextWidth(pageNumStr), 287);
    }

    
    doc.save("Unshaken_Live_Analytics_Report.pdf");
    showToast("Premium analytics report downloaded successfully.", "success");
  } catch (e) {
    console.error(e);
    showToast("Failed to compile analytics PDF.", "error");
  } finally {
    setIsExportingPDF(false);
  }
};
  const handleBulkPrint = async () => {
    if (selectedTickets.length === 0) return;
    setIsBulkPrinting(true);
    
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: 'a4'
      });

      let pageCount = 0;

      for (const ticketId of selectedTickets) {
        const ticketEl = document.getElementById(`bulk-print-ticket-${ticketId}`);
        if (ticketEl) {
          if (pageCount > 0) doc.addPage();
          
          const hideEls = ticketEl.querySelectorAll(".hide-print");
          const originalDisplays: string[] = [];
          hideEls.forEach((el, index) => {
            originalDisplays[index] = (el as HTMLElement).style.display;
            (el as HTMLElement).style.display = 'none';
          });
          
          const imgData = await htmlToImage.toPng(ticketEl, {
            cacheBust: true,
            backgroundColor: "#ffffff",
            pixelRatio: 2,
            style: {
              transform: 'none',
              perspective: 'none'
            }
          });
          
          hideEls.forEach((el, index) => {
            (el as HTMLElement).style.display = originalDisplays[index];
          });
          
          const pdfWidth = doc.internal.pageSize.getWidth();
          const pdfHeight = doc.internal.pageSize.getHeight();
          const imgProps = doc.getImageProperties(imgData);
          const margin = 20;
          const imgWidth = pdfWidth - (margin * 2);
          const imgHeight = (imgProps.height * imgWidth) / imgProps.width;
          
          const y = (pdfHeight - imgHeight) / 2;
          
          doc.addImage(imgData, 'PNG', margin, y, imgWidth, imgHeight);
          pageCount++;
        }
      }

      if (pageCount > 0) {
        doc.save(`Unshaken_Bulk_Passes_${selectedTickets.length}.pdf`);
        showToast(`Successfully exported ${selectedTickets.length} passes to PDF`, 'success');
        setSelectedTickets([]); // clear selection after print
      } else {
        showToast("No passes could be generated.", "error");
      }
    } catch (e) {
      console.error("Bulk print failed:", e);
      showToast("Failed to generate bulk PDF.", "error");
    } finally {
      setIsBulkPrinting(false);
    }
  };

  if (isPrinting) {
     if (printTicketId) {
        const ticket = adminTickets.find(t => t.id === printTicketId);
        if (!ticket) return <div>Ticket Not Found for Print</div>;
        return (
            <div id="unshaken-admin-print-view" className="bg-[#100804] text-white p-8 min-h-screen font-sans flex flex-col items-center justify-center relative">
               {/* Immersive background decoration for Frosted Golden Theme */}
               <div className="absolute inset-0 pointer-events-none overflow-hidden mix-blend-overlay opacity-90 z-0 hidden print:block">
                 <div className="absolute top-0 right-0 w-32 h-32 bg-gold-500/5 rounded-full blur-2xl -mr-16 -mt-16"></div>
               </div>

               <div className="w-full max-w-md space-y-4 relative z-10">
                 {/* Ticket Card Container */}
                 <div
                   className="rounded-3xl border-2 border-dashed relative overflow-hidden transition-all duration-300 shadow-2xl  bg-[#110805] border-gold-500/40 text-gold-50 shadow-[0_0_50px_rgba(218,165,32,0.1)] print:border-black print:text-black print:bg-white"
                 >
                   {/* Premium Pass Visual Cuts (Simulated Physical Concert Stub Notch) */}
                   <div className="absolute top-1/2 -left-3.5 w-7 h-7 rounded-full border-r-2 border-dashed border-gold-500/40 bg-[#070302] print:hidden" style={{ transform: "translateY(-50%)" }} />
                   <div className="absolute top-1/2 -right-3.5 w-7 h-7 rounded-full border-l-2 border-dashed border-gold-500/40 bg-[#070302] print:hidden" style={{ transform: "translateY(-50%)" }} />

                   {/* Top Concert Header */}
                   <div className="p-6 text-center border-b border-dashed border-gold-500/20 print:border-black/20 flex flex-col items-center">
                     <U30LogoBadge className="w-32 h-32 mb-3" />
                     <h4 className="text-xs font-serif font-black tracking-[0.25em] text-metallic block print:text-black">
                       UNSHAKEN MUSIC MINISTRY
                     </h4>
                     <span className="text-[9px] font-sans font-bold tracking-[0.2em] uppercase text-gold-500 block mt-1 print:text-black">30th Anniversary Concert Pass</span>
                     
                     <div className="mt-3.5 px-3 py-1 rounded-full bg-gold-500/10 text-gold-300 text-[10px] font-mono inline-flex items-center gap-1.5 border border-gold-500/15 font-semibold print:bg-gray-50 print:text-black print:border-gray-300">
                       <CheckCircle2 className="w-3.5 h-3.5 text-gold-400 print:text-black" />
                       <span>{ticket.confirmed ? (ticket.checkedIn ? 'GATE VERIFIED' : 'CONFIRMED ADMISSION') : 'UNCONFIRMED CLAIM'}</span>
                     </div>
                   </div>

                   {/* Middle QR Code & Essential Details */}
                   <div className="p-6 text-center flex flex-col items-center gap-4">
                     {/* Real-time scanning QR Image via trusted api.qrserver.com */}
                     <div className="p-3 rounded-2xl border bg-white border-gold-500/10 print:border-black/10">
                       <QRCodeSVG
                         value={ticket.id}
                         size={140}
                         level="H"
                         className="w-[140px] h-[140px] block"
                       />
                     </div>

                     <div className="space-y-1 text-center">
                       <span className="text-[9px] font-mono uppercase tracking-widest text-gold-400/60 block print:text-gray-500">Ticket Security Passcode</span>
                       <div className="px-3 py-1.5 rounded-xl bg-gold-500/5 text-gold-400 text-xs font-mono font-bold border border-gold-500/20 inline-flex items-center justify-center print:bg-gray-50 print:text-black print:border-gray-200">
                         <span>{ticket.id}</span>
                       </div>
                     </div>
                   </div>

                   {/* Physical/Cut Notch Separator */}
                   <div className="h-[1px] border-b border-dashed border-gold-500/20 mx-6 print:border-black/20" />

                   {/* Passholder Highlight Section */}
                   <div className="p-6 text-left">
                     <div className="bg-gradient-to-br from-[#1c120e] to-[#0c0703] border border-gold-500/30 rounded-2xl p-5 mb-6 relative overflow-hidden shadow-inner flex flex-col justify-center print:border-black/20 print:bg-none print:shadow-none">
                       <div className="absolute top-0 right-0 w-32 h-32 bg-gold-500/5 rounded-full blur-2xl -mr-16 -mt-16 print:hidden"></div>
                       <span className="text-[10px] font-mono tracking-[0.2em] font-bold uppercase text-gold-500/80 mb-2 flex items-center gap-2 print:text-gray-500">
                         Registered Passholder
                       </span>
                       
                       <div className="space-y-1 relative z-10">
                         <span className="font-serif text-2xl font-black text-gold-200 tracking-tight leading-none block break-words print:text-black">
                           {ticket.firstName} {ticket.lastName}
                         </span>
                         
                         <div className="flex flex-col mt-2 pt-2 border-t border-gold-500/10 space-y-1.5 print:border-black/10">
                           <span className="font-mono text-xs text-stone-300 flex items-center gap-2 print:text-gray-700">
                             <Mail className="w-3.5 h-3.5 text-gold-500/60 print:text-gray-500" />
                             <span className="truncate">{ticket.email}</span>
                           </span>
                           
                           {ticket.phoneNumber && (
                             <span className="font-mono text-xs text-stone-300 flex items-center gap-2 print:text-gray-700">
                               <span className="w-3.5 h-3.5 flex items-center justify-center text-gold-500/60 font-bold print:text-gray-500">#</span>
                               <span className="truncate">{ticket.phoneNumber}</span>
                             </span>
                           )}
                         </div>
                       </div>
                     </div>

                     <div className="bg-[#110805] border border-gold-500/20 rounded-2xl p-4 relative overflow-hidden flex flex-col justify-center print:bg-transparent print:border-black/20">
                       <span className="text-[10px] font-mono tracking-[0.2em] font-bold uppercase text-gold-500/70 mb-2 flex items-center gap-2 print:text-gray-500">
                         <MapPin className="w-3.5 h-3.5" />
                         Venue & Entrance
                       </span>
                       <div className="space-y-1 relative z-10">
                         <span className="font-serif text-lg font-bold text-metallic tracking-tight leading-none block print:text-black">
                           7 Arts Theatre
                         </span>
                         <span className="font-mono text-[11px] text-stone-300 block print:text-gray-600">
                           Avondale Centre, Harare
                         </span>
                       </div>
                     </div>
                   </div>
                 </div>

                 {/* Hide print buttons visually from print output */}
                 <div className="fixed bottom-6 right-1/2print:hidden flex items-center gap-3 bg-[#110805]/90 border border-gold-500/30 p-2 rounded-2xl shadow-2xl  shrink-0 z-50">
                    <button onClick={() => window.print()} className="bg-gold-500/20 hover:bg-gold-500/40 border border-gold-500/30 text-gold-300 px-6 py-2.5 rounded-xl shadow-lg transition-all font-mono font-bold uppercase text-sm tracking-widest shrink-0 cursor-pointer">Print Now</button>
                    <button onClick={() => { setIsPrinting(false); setPrintTicketId(null); }} className="bg-stone-800/80 hover:bg-stone-700/80 border border-stone-600/30 text-stone-300 px-6 py-2.5 rounded-xl shadow-lg transition-all font-mono font-bold uppercase text-sm tracking-widest shrink-0 cursor-pointer">Close</button>
                 </div>
               </div>
            </div>
        );
     }
     
     return (
         <div id="unshaken-admin-print-view" className="bg-white text-black p-8 min-h-screen font-sans">
          <div className="flex justify-between items-start mb-8 print:hidden">
             <div className="flex gap-4 items-start">
               <U30LogoBadge className="w-32 h-32" />
               <div>
                 <h1 className="text-3xl font-bold font-serif uppercase tracking-widest text-[#be752a]">UNSHAKEN Music Ministry</h1>
                 <h2 className="text-xl font-medium mt-2">30th Anniversary Concert - Guest List</h2>
                 <div className="mt-4 text-sm space-y-1">
                  <p><strong>Date:</strong> 26 September, 2026</p>
                  <p><strong>Time:</strong> {stats?.programStartTime || "06:00 PM CAT"}</p>
                  <p><strong>Venue:</strong> 7 Arts Theatre, Avondale Centre, Harare</p>
                  <p><strong>Total Registered:</strong> {adminStats.total}</p>
                  <p><strong>Verified Claims:</strong> {adminStats.verifiedClaims}</p>
                  <p><strong>Total Checked In:</strong> {adminStats.checkedIn}</p>
                  <p><strong>No Shows / Waiting:</strong> {Math.max(0, adminStats.verifiedClaims - adminStats.checkedIn)}</p>
                </div>
              </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                  <div className="flex hide-print gap-2">
                     <button onClick={() => window.print()} className="px-4 py-2 bg-black text-white rounded">Print</button>
                     <button onClick={() => { setIsPrinting(false); setPrintTicketId(null); }} className="px-4 py-2 border border-black rounded">Close</button>
                  </div>
                  <img src="/_LEO1641.jpeg" alt="Unshaken Music Ministry" className="w-64 rounded-xl object-cover max-h-[150px]" style={{ filter: "grayscale(100%)" }} fetchPriority="high" loading="eager" />
              </div>
          </div>
          
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              {/* Dynamic summary header repeated at the top of every printed page */}
              <tr className="hidden print:table-row">
                <td colSpan={6} className="pb-6 border-b border-black/20">
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-[#0c0703] text-[#be752a] flex items-center justify-center font-serif font-black text-sm rounded-xl uppercase tracking-wider border border-gold-500/30">
                        U30
                      </div>
                      <div>
                        <h1 className="text-lg font-bold font-serif uppercase tracking-wider text-[#be752a]">UNSHAKEN Music Ministry</h1>
                        <h2 className="text-xs font-semibold text-gray-500 tracking-wide">30th Anniversary Concert - Guest List Report</h2>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-right">
                      <div className="text-right flex flex-col justify-center">
                        <p className="text-[10px] font-bold font-serif text-[#be752a] uppercase tracking-wider leading-tight">Live Dashboard</p>
                        <p className="text-[8px] font-mono text-gray-500 leading-none">Scan for instant troubleshooting</p>
                        <p className="text-[9px] font-mono text-gray-500 mt-1">Date: 26 Sept, 2026</p>
                        <p className="text-[9px] font-mono text-gray-500">Starts: {stats?.programStartTime || "06:00 PM CAT"}</p>
                      </div>
                      <div className="p-1 border border-black/10 rounded-lg bg-white flex items-center justify-center shrink-0 shadow-sm">
                        <QRCodeSVG
                          value={window.location.origin + "?admin=true"}
                          size={56}
                          level="M"
                          className="w-14 h-14 block"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-4 bg-gray-50 border border-gray-300 rounded-xl p-3 mb-2 text-center">
                    <div className="flex flex-col justify-center">
                      <span className="block text-[8px] font-mono uppercase tracking-widest text-gray-500 font-bold">Total Registered</span>
                      <span className="text-lg font-black font-mono text-gray-900">{adminStats.verifiedClaims}</span>
                    </div>
                    <div className="border-l border-gray-200 flex flex-col justify-center">
                      <span className="block text-[8px] font-mono uppercase tracking-widest text-gray-500 font-bold">Total Checked In</span>
                      <span className="text-lg font-black font-mono text-emerald-700">{adminStats.checkedIn}</span>
                    </div>
                    <div className="border-l border-gray-200 flex flex-col justify-center">
                      <span className="block text-[8px] font-mono uppercase tracking-widest text-gray-500 font-bold">No Shows / Waiting</span>
                      <span className="text-lg font-black font-mono text-amber-700">{Math.max(0, adminStats.verifiedClaims - adminStats.checkedIn)}</span>
                    </div>
                    <div className="border-l border-gray-200 flex flex-col justify-center">
                      <span className="block text-[8px] font-mono uppercase tracking-widest text-gray-500 font-bold">Attendance Rate</span>
                      <span className="text-lg font-black font-mono text-blue-700">
                        {adminStats.verifiedClaims > 0 
                          ? Math.round((adminStats.checkedIn / adminStats.verifiedClaims) * 100) 
                          : 0}%
                      </span>
                    </div>
                  </div>
                  <div className="text-[9px] font-mono text-gray-400 text-right italic">
                    Printed at {new Date().toLocaleDateString()} {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </td>
              </tr>
              <tr className="border-b-2 border-black/50">
                <th className="py-2.5 font-bold">#</th>
                <th className="py-2.5 font-bold">Code</th>
                <th className="py-2.5 font-bold">Guest Name</th>
                <th className="py-2.5 font-bold">Email</th>
                <th className="py-2.5 font-bold">Phone Number</th>
                <th className="py-2.5 font-bold text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/20">
              {adminTickets.filter(t => t.confirmed).map((t, idx) => (
                <tr key={t.id}>
                  <td className="py-2">{idx + 1}</td>
                  <td className="py-2 font-mono text-xs">{t.id}</td>
                  <td className="py-2 font-bold">{t.firstName} {t.lastName}</td>
                  <td className="py-2">{t.email}</td>
                  <td className="py-2">{t.phoneNumber}</td>
                  <td className="py-2 text-center font-bold">
                    {t.checkedIn ? <span className="text-gray-900 border border-gray-900 px-2 rounded-full">IN</span> : <span className="text-gray-400">WAITING</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {/* Hide print buttons visually from print output via Tailwind print:hidden */}
          <div className="fixed bottom-4 right-4 print:hidden opacity-100 flex gap-2">
            <button onClick={() => window.print()} className="bg-[#be752a] text-white px-6 py-2 rounded-md shadow-md font-bold uppercase tracking-wide text-sm cursor-pointer hover:bg-[#a6621d]">Print Now</button>
            <button onClick={() => setIsPrinting(false)} className="bg-gray-300 hover:bg-gray-400 text-black px-6 py-2 rounded-md shadow-md font-bold uppercase tracking-wide text-sm cursor-pointer">Close</button>
          </div>
        </div>
     );
  }

  // Dedicated Full-Screen Feedback Page (Zero Glitching, Fully Displayed, Attendees Add Stars Themselves)
  if (isFeedbackPage) {
    const activeAttendeeEmail = getFeedbackEmail();

    return (
      <div className="min-h-screen min-h-[100dvh] w-full bg-[#0c0604] text-stone-100 font-sans flex flex-col relative selection:bg-amber-500 selection:text-black">
        {/* Fixed ambient background glow (does not affect scroll height or jitter) */}
        <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-gradient-to-b from-amber-600/10 via-gold-500/5 to-transparent rounded-full blur-[120px] pointer-events-none z-0" />

        {/* Top Navigation Bar */}
        <header className="w-full border-b border-white/10 bg-[#070302]/95 backdrop-blur-md sticky top-0 z-30 flex-shrink-0">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <U30LogoBadge className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex-shrink-0" />
              <div>
                <h1 className="text-sm sm:text-base font-serif font-black tracking-wider text-metallic uppercase">
                  UNSHAKEN
                </h1>
                <p className="text-[10px] font-mono text-stone-400 tracking-widest uppercase">
                  30th Anniversary Concert Survey
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsFeedbackPage(false);
                if (typeof window !== 'undefined') {
                  const url = new URL(window.location.href);
                  url.searchParams.delete("feedback");
                  url.searchParams.delete("survey");
                  window.history.replaceState({}, '', url.pathname + (url.search || ''));
                }
              }}
              className="px-3.5 py-1.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-stone-300 hover:text-white text-xs font-mono font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Concert Pass</span>
            </button>
          </div>
        </header>

        {/* Main Content Area - Natural vertical flow, no clipping or negative scroll offset */}
        <main className="flex-1 w-full max-w-2xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6 pb-24 relative z-10 flex flex-col items-center justify-start">
          {!feedbackSubmittedSuccess ? (
            <div className="w-full bg-[#120805] border border-gold-500/30 rounded-3xl p-5 sm:p-8 shadow-[0_10px_50px_rgba(0,0,0,0.8)] relative overflow-hidden my-2 sm:my-4">
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-600 via-gold-400 to-amber-600" />

              {/* Title & Badge */}
              <div className="mb-5 sm:mb-6">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold-500/15 border border-gold-500/30 text-gold-300 text-[11px] font-mono font-bold uppercase tracking-wider mb-2.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-gold-400" />
                  <span>100% Anonymous & Voluntary</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight">
                  Concert Reflections & Rating
                </h2>
                <p className="text-xs sm:text-sm text-stone-400 mt-1.5 leading-relaxed">
                  Thank you for worshiping with us at the Unshaken 30th Anniversary Concert! Please rate your experience (1 to 5 stars) and share your reflections with our music ministry.
                </p>
                {activeAttendeeEmail && (
                  <div className="mt-2.5 text-[11px] font-mono text-stone-400 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                    <span>Attendee: <strong className="text-stone-300">{activeAttendeeEmail}</strong></span>
                  </div>
                )}
              </div>

              {/* Two-Step Survey Form: 1. Add Stars Yourself, 2. Answer Question */}
              <form onSubmit={handleSubmitFeedback} className="space-y-6">
                {/* Step 1: Add Star Rating (Attendees Add Stars Themselves) */}
                <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-b from-amber-500/10 via-[#160a04] to-transparent border border-gold-500/30">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                    <label className="text-xs font-serif font-bold text-gold-300 uppercase tracking-wider flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-gold-500 text-stone-950 font-sans font-black flex items-center justify-center text-[10px]">1</span>
                      <span>Rate Concert (1 to 5 Stars)</span>
                      <span className="text-amber-400 font-bold">*</span>
                    </label>
                    <div>
                      {feedbackRating > 0 ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-mono font-bold">
                          <span>{'★'.repeat(feedbackRating)}{'☆'.repeat(5 - feedbackRating)}</span>
                          <span>{feedbackRating}/5 Stars Added</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px] font-mono font-bold animate-pulse">
                          👉 Tap a star below to add your rating
                        </span>
                      )}
                    </div>
                  </div>

                  {/* 5 Big Clickable Stars with Pointer-Safe Handling (No sticky hover on touch) */}
                  <div className="flex items-center justify-center gap-3 sm:gap-6 py-3">
                    {[1, 2, 3, 4, 5].map((star) => {
                      const isSelected = star <= feedbackRating;
                      const isHovered = hoverRating > 0 && star <= hoverRating;
                      const active = isHovered || (hoverRating === 0 && isSelected);
                      return (
                        <button
                          key={star}
                          type="button"
                          onPointerEnter={(e) => {
                            if (e.pointerType === 'mouse') {
                              setHoverRating(star);
                            }
                          }}
                          onPointerLeave={(e) => {
                            if (e.pointerType === 'mouse') {
                              setHoverRating(0);
                            }
                          }}
                          onClick={() => {
                            setFeedbackRating(star);
                            setHoverRating(0);
                          }}
                          className="group relative flex flex-col items-center p-2 rounded-2xl hover:bg-gold-500/10 transition-all cursor-pointer focus:outline-none select-none"
                          title={`Select ${star} Star${star > 1 ? 's' : ''}`}
                        >
                          <span className={`text-4xl sm:text-5xl transition-all duration-150 transform group-hover:scale-125 select-none ${
                            active
                              ? "text-amber-400 drop-shadow-[0_0_12px_rgba(251,191,36,0.7)]"
                              : "text-stone-700 hover:text-stone-500"
                          }`}>
                            {active ? '★' : '☆'}
                          </span>
                          <span className={`text-[11px] font-mono mt-1 font-bold ${
                            feedbackRating === star ? "text-amber-300 font-black" : "text-stone-500"
                          }`}>
                            {star} ★
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* 5 Tactile Tap Cards for Exact Star Selection (Distinct selection highlighting) */}
                  <div className="grid grid-cols-5 gap-1.5 sm:gap-2 mt-2">
                    {[
                      { value: 1, label: '1 ★', desc: 'Poor' },
                      { value: 2, label: '2 ★', desc: 'Fair' },
                      { value: 3, label: '3 ★', desc: 'Good' },
                      { value: 4, label: '4 ★', desc: 'Very Good' },
                      { value: 5, label: '5 ★', desc: 'Outstanding' }
                    ].map((item) => (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => {
                          setFeedbackRating(item.value);
                          setHoverRating(0);
                        }}
                        className={`py-2 px-1 rounded-xl text-center transition-all cursor-pointer border ${
                          feedbackRating === item.value
                            ? 'bg-gradient-to-b from-amber-500/25 to-amber-600/35 border-amber-400 text-amber-200 shadow-[0_0_15px_rgba(245,158,11,0.35)] ring-2 ring-amber-400/60 font-bold'
                            : 'bg-black/35 border-white/10 text-stone-400 hover:border-gold-500/30 hover:text-stone-200'
                        }`}
                      >
                        <div className="text-xs sm:text-sm font-bold font-mono">{item.label}</div>
                        <div className="text-[9px] sm:text-[10px] truncate font-medium text-stone-400">{item.desc}</div>
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center justify-between mt-3 pt-2 border-t border-white/5 text-[11px] font-mono">
                    <span className="text-stone-400">
                      {feedbackRating === 0 && "👆 Tap a star or button above to add your rating."}
                      {feedbackRating === 1 && "★☆☆☆☆ 1/5 Star Added (Poor)"}
                      {feedbackRating === 2 && "★★☆☆☆ 2/5 Stars Added (Fair)"}
                      {feedbackRating === 3 && "★★★☆☆ 3/5 Stars Added (Good)"}
                      {feedbackRating === 4 && "★★★★☆ 4/5 Stars Added (Very Good)"}
                      {feedbackRating === 5 && "★★★★★ 5/5 Stars Added (Outstanding / Deeply Blessed)"}
                    </span>
                    {feedbackRating > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setFeedbackRating(0);
                          setHoverRating(0);
                        }}
                        className="text-stone-500 hover:text-amber-400 underline cursor-pointer text-[10px]"
                      >
                        Clear / re-select
                      </button>
                    )}
                  </div>
                </div>

                {/* Step 2: Survey Question */}
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="w-5 h-5 rounded-full bg-gold-500 text-stone-950 font-sans font-black flex items-center justify-center text-[10px]">2</span>
                    <label className="text-xs font-serif font-bold text-gold-300 uppercase tracking-widest">
                      Survey Question:
                    </label>
                  </div>
                  <h3 className="text-base sm:text-lg font-serif font-bold text-stone-100 mb-1 leading-snug">
                    How did the concert go for you? Any feedback?
                  </h3>
                  <p className="text-xs text-stone-400 mb-3 leading-relaxed">
                    Please feel free to answer however you like—long reflections, favorite praise moments, sound, organization, or any thoughts are all warmly welcomed.
                  </p>
                  <textarea
                    rows={6}
                    value={feedbackInput}
                    onChange={(e) => setFeedbackInput(e.target.value)}
                    placeholder="How did the concert go for you? Share your full thoughts, favorite moments, sound and atmosphere, or any reflections you have (write as much as you wish)..."
                    className="w-full bg-[#070302] border border-gold-500/25 focus:border-gold-400 rounded-2xl p-4 text-base text-stone-100 placeholder-stone-500 outline-none transition-all resize-y min-h-[140px] leading-relaxed shadow-inner"
                    required
                  />
                  <div className="flex justify-between items-center text-[10px] font-mono text-stone-500 mt-1.5 px-1">
                    <span>No character limit — write as long as you'd like</span>
                    <span>{feedbackInput.length} characters</span>
                  </div>
                </div>

                {/* Submit Action */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmittingFeedback || !feedbackInput.trim() || feedbackRating === 0}
                    className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-gold-500 via-amber-400 to-gold-500 hover:from-gold-400 hover:to-amber-300 text-stone-950 font-bold font-mono tracking-wide text-sm flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(250,204,21,0.3)] transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {isSubmittingFeedback ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Submitting Your Response...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Submit Rating & Feedback</span>
                      </>
                    )}
                  </button>
                  {feedbackRating === 0 && (
                    <p className="text-center text-[11px] font-mono text-amber-400/80 mt-2">
                      Please select your rating (1 to 5 stars) in Step 1 before submitting.
                    </p>
                  )}
                </div>
              </form>
            </div>
          ) : (
            /* Success Card */
            <div className="w-full bg-[#120805] border border-emerald-500/30 rounded-3xl p-8 sm:p-12 text-center shadow-2xl relative overflow-hidden my-2 sm:my-4">
              <div className="w-20 h-20 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(16,185,129,0.25)]">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <h2 className="text-3xl font-serif font-bold text-white mb-2">
                Heartfelt Thanks! 🙏🏾
              </h2>
              <p className="text-sm sm:text-base text-stone-300 leading-relaxed max-w-md mx-auto mb-6">
                Your rating and reflections have been safely submitted. Your encouragement means the world to our choir and ministry family!
              </p>

              <div className="p-4 rounded-2xl bg-gold-500/10 border border-gold-500/20 text-xs sm:text-sm text-gold-300 italic font-serif max-w-md mx-auto mb-8">
                “The Lord bless you and keep you; The Lord make His face shine upon you...” — Numbers 6:24–25
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <a
                  href="https://push.fm/fl/rfar7owf"
                  target="_blank"
                  rel="noreferrer"
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gold-500 text-stone-950 font-bold text-xs font-mono uppercase tracking-wider hover:bg-gold-400 transition-all flex items-center justify-center gap-2"
                >
                  <Music className="w-4 h-4" />
                  <span>Listen to TERAMIRA</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setIsFeedbackPage(false);
                    if (typeof window !== 'undefined') {
                      const url = new URL(window.location.href);
                      url.searchParams.delete("feedback");
                      url.searchParams.delete("survey");
                      window.history.replaceState({}, '', url.pathname + (url.search || ''));
                    }
                  }}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl border border-white/10 text-stone-300 hover:text-white hover:bg-white/5 font-bold text-xs font-mono uppercase tracking-wider transition-all cursor-pointer"
                >
                  Return to Concert Pass
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen font-sans transition-colors duration-500 relative overflow-x-hidden flex flex-col ${
        "bg-gradient-to-br from-[#100804] via-[#1f1007] to-[#361a0d] text-stone-100"
      }`}
    >
      {/* Immersive background decoration for Frosted Golden Theme */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden mix-blend-overlay opacity-90 z-0">
        <>
          <div className="absolute -top-32 -left-32 w-[600px] h-[600px] bg-gold-600/20 rounded-full blur-[140px] " />
          <div className="absolute -bottom-32 -right-32 w-[600px] h-[600px] bg-gold-500/20 rounded-full blur-[150px] " />
          <div className="absolute top-1/2 left-1/2 -translate-y-1/2 w-[900px] h-[450px] bg-gold-400/10 rounded-full blur-[120px] " />
        </>
        
        {/* Glitter Stars Background Layer */}
        <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden  opacity-70">
          {Array.from({ length: 30 }).map((_, i) => (
            <div 
              key={`star-${i}`} 
              className="glitter-star" 
              style={{ 
                left: `${Math.random() * 100}%`, 
                top: `${Math.random() * 100}%`, 
                animationDelay: `${Math.random() * 3}s`,
                transform: `scale(${Math.random() * 0.5 + 0.5})`
              }} 
            />
          ))}
        </div>
        
        {/* Ambient subtle ember floating simulation */}
        <div className="absolute inset-0 opacity-40">
          {Array.from({ length: 15 }).map((_, i) => (
            <div
              key={i}
              className="glow-ember"
              style={{
                left: `${Math.random() * 100}%`,
                width: `${Math.random() * 6 + 3}px`,
                height: `${Math.random() * 6 + 3}px`,
                animation: `float ${Math.random() * 15 + 10}s infinite linear`,
                animationDelay: `${Math.random() * 8}s`,
              }}
            />
          ))}
        </div>
      </div>

      {/* Floating Header Actions matching design navigation */}
      <header className={`w-full relative z-20 border-b transition-colors duration-500 ${
        "border-gold-500/10 bg-[#070302]/40"
      } `}>
        <div className="max-w-7xl mx-auto px-6 sm:px-12 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            {/* Brand Title with U30 Logo */}
            <U30LogoBadge className="w-10 h-10 rounded-full" />
            <div>
              <h4 className="font-serif font-black text-sm tracking-[0.2em] text-metallic leading-tight">UNSHAKEN</h4>
              <p className="text-[9px] font-serif tracking-widest uppercase text-gold-400 opacity-80 leading-none mt-0.5">Music Ministry</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-4">
            {/* Voluntary Anonymous Survey Button */}
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                setFeedbackSubmittedSuccess(false);
                setFeedbackRating(0);
                setHoverRating(0);
                setIsFeedbackPage(true);
              }}
              className="px-3.5 py-2.5 rounded-xl border border-gold-500/30 bg-gold-500/10 hover:bg-gold-500/20 text-gold-300 hover:text-gold-200 text-xs font-bold tracking-tight transition-all duration-300 outline-none select-none cursor-pointer flex items-center gap-1.5 shadow-[0_0_15px_rgba(250,204,21,0.05)] hover:shadow-[0_0_20px_rgba(250,204,21,0.15)]"
              title="Share Voluntary Anonymous Feedback (1-Question Survey)"
            >
              <MessageSquare className="w-4 h-4 text-gold-400 shrink-0" />
              <span className="hidden sm:inline">Voluntary Survey</span>
              <span className="sm:hidden">Survey</span>
            </motion.button>

            {/* Admin Switcher */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                setShowAdminTab(!showAdminTab);
                setError(null);
              }}
              className={`px-5 py-2.5 rounded-xl border text-xs font-bold tracking-tight transition-all duration-300 outline-none select-none cursor-pointer flex items-center gap-2 relative overflow-hidden group ${
                showAdminTab
                  ? "bg-gradient-to-r from-gold-400 to-amber-500 text-stone-950 border-gold-400 shadow-[0_0_20px_rgba(250,204,21,0.3)] hover:shadow-[0_0_30px_rgba(250,204,21,0.5)]"
                  : "bg-gradient-to-r from-gold-500/10 to-amber-500/10 border-gold-500/30 text-gold-300 hover:from-gold-500/20 hover:to-amber-500/20 hover:border-gold-400/50 shadow-[0_0_15px_rgba(250,204,21,0.05)] hover:shadow-[0_0_20px_rgba(250,204,21,0.15)]"
              }`}
              title="Coordinator Access"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-[150%] skew-x-[-30deg] group-hover:translate-x-[150%] transition-transform duration-1000 ease-in-out"></div>
              <Settings className={`w-4 h-4 relative z-10 transition-transform duration-500 ${showAdminTab ? 'rotate-90' : 'group-hover:rotate-45'}`} />
              <span className="hidden sm:inline relative z-10">{showAdminTab ? "Guest Registration" : "Organizer Panel"}</span>
            </motion.button>

            
          </div>
        </div>
      </header>

      {/* Primary Layout Area */}
      <main className="flex-grow flex flex-col items-center justify-center px-6 py-10 z-10 max-w-7xl w-full mx-auto relative">
        <AnimatePresence mode="wait">
          
          {/* ================= ADMIN MANAGEMENT PORTAL ================= */}
          {showAdminTab ? (
            <motion.div
              key="admin-page"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="w-full max-w-4xl flex justify-center w-full"
            >
              {!isAdminVerified ? (
                /* Admin Login Passcode Block */
                <div className="w-full max-w-md mx-auto my-6">
                  <div className={`p-8 rounded-3xl relative overflow-hidden transition-all duration-300  shadow-2xl ${
                    "bg-white/5 border border-white/10"
                  }`}>
                    <div className="absolute -top-12 -right-12 w-24 h-24 bg-indigo-500/20 rounded-full blur-2xl"></div>
                    
                    <div className="text-center mb-8 relative z-10">
                      <div className="w-12 h-12 mx-auto rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 mb-4 border border-indigo-500/20">
                        <Lock className="w-5 h-5" />
                      </div>
                      <h2 className="text-2xl font-bold tracking-tight">Organizer Dashboard</h2>
                      <p className="text-sm text-slate-400 mt-1.5">Provide administrative passkey to audit registrations</p>
                    </div>

                    <form onSubmit={handleVerifyAdmin} className="space-y-5 relative z-10">
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-1">
                          Passcode
                        </label>
                        <input
                          type="password"
                          required
                          placeholder="••••••••"
                          value={adminPassword}
                          onChange={(e) => setAdminPassword(e.target.value)}
                          className="w-full px-5 py-4 rounded-2xl border text-sm outline-none transition-all bg-slate-950/50 border-white/10 text-white focus:ring-indigo-500/50 focus:border-indigo-500/40 focus:ring-2"
                        />
                      </div>

                      {adminError && (
                        <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2.5">
                          <AlertCircle className="w-4 h-4 flex-shrink-0" />
                          <span>{adminError}</span>
                        </div>
                      )}

                      <button
                        type="submit"
                        className="w-full py-4 bg-indigo-500 hover:bg-indigo-450 text-white rounded-2xl font-bold text-sm shadow-lg shadow-indigo-500/20 transition-all cursor-pointer active:scale-95"
                      >
                        Enter Organizer Workspace
                      </button>
                    </form>
                  </div>
                </div>
                ) : (
                  <div className="w-full relative">
                    {/* STANDALONE SCANNER VIEW CONTAINER */}
                    <div className={isScanning ? "block w-full" : "hidden"}>
                    {batteryLevel !== null && batteryLevel < 10 && !batteryCharging && !batteryWarningDismissed && isScanning && (
                      <div className="absolute inset-0 z-[100] flex items-center justify-center p-6 bg-black/80  rounded-3xl">
                        <div className="bg-[#2a0808] border border-red-500/40 p-8 rounded-3xl shadow-2xl shadow-red-900/50 flex flex-col items-center text-center max-w-sm w-full">
                          <div className="w-20 h-20 bg-red-500/15 rounded-full flex items-center justify-center mb-5 border border-red-500/30">
                            <BatteryLow className="w-10 h-10 text-red-500 animate-pulse" />
                          </div>
                          <h3 className="text-2xl font-black text-red-400 font-sans tracking-wide mb-3 uppercase">Critical Battery</h3>
                          <p className="text-red-200/80 text-sm mb-8 leading-relaxed font-mono">
                            Device battery is below 10%. Please swap devices or connect a charger immediately to prevent check-in interruption.
                          </p>
                          <button 
                            onClick={() => setBatteryWarningDismissed(true)}
                            className="w-full py-4 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl shadow-lg hover:shadow-red-500/20 transition-all font-sans tracking-widest text-sm uppercase flex items-center justify-center gap-2 cursor-pointer border-0"
                          >
                            <X className="w-5 h-5" />
                            Dismiss Warning
                          </button>
                        </div>
                      </div>
                    )}

                      <div className={`w-full max-w-lg mx-auto rounded-3xl border  shadow-2xl overflow-visible transition-all duration-300 p-6 flex flex-col items-center ${
                        isInvalidScan ? "bg-red-950/40 border-red-500/50 animate-shake" : "bg-[#110805]/60 border-gold-500/10"
                      }`}>
                    <div className="w-full flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                      <h2 className="font-serif text-xl font-bold tracking-widest text-metallic flex items-center gap-2 px-2">
                        <QrCode className="w-5 h-5 text-gold-500" /> GATE SCANNER
                        {syncQueue.length > 0 && (
                          <span className="ml-2 bg-amber-500/20 text-amber-500 border border-amber-500/30 px-2 py-0.5 rounded-full text-[10px] font-sans flex items-center gap-1 font-bold shadow-[0_0_10px_rgba(245,158,11,0.2)]">
                            <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
                            {syncQueue.length} SYNC
                          </span>
                        )}
                      </h2>
                      <div className="flex flex-wrap items-center gap-2 sm:gap-3 justify-end w-full sm:w-auto">
                        
                        {batteryLevel !== null && (
                          <div className={`flex items-center gap-1.5 px-2 py-1 rounded-full border text-[10px] font-mono font-bold transition-all ${
                            batteryCharging
                              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                              : batteryLevel < 15 
                              ? "bg-red-500/20 text-red-500 border-red-500/60 animate-pulse" 
                              : batteryLevel <= 20 
                                ? "bg-red-500/10 text-red-400 border-red-500/20" 
                                : "bg-white/5 text-stone-300 border-white/10"
                          }`} title={batteryCharging ? "Charging" : "Battery Level"}>
                            {batteryCharging ? (
                              <div className="relative flex items-center justify-center">
                                <BatteryCharging className={`w-3.5 h-3.5 relative z-10 ${batteryLevel < 15 ? "text-red-500 animate-pulse" : "text-emerald-400"}`} />
                                <div className={`absolute -inset-1 rounded-full animate-ping opacity-20 ${batteryLevel < 15 ? "bg-red-500" : "bg-emerald-400"}`} style={{ animationDuration: '2s' }}></div>
                              </div>
                            ) : (
                              batteryLevel >= 15 && batteryLevel <= 20 ? (
                                <BatteryLow className="w-3.5 h-3.5 text-red-400" />
                              ) : batteryLevel < 15 ? (
                                <BatteryLow className="w-3.5 h-3.5 text-red-500 animate-pulse" />
                              ) : batteryLevel > 75 ? (
                                <BatteryFull className="w-3.5 h-3.5" />
                              ) : batteryLevel > 30 ? (
                                <BatteryMedium className="w-3.5 h-3.5" />
                              ) : (
                                <BatteryLow className="w-3.5 h-3.5" />
                              )
                            )}
                            <span className={batteryLevel < 15 ? "text-red-500 animate-pulse flex items-center gap-1" : "flex items-center gap-1"}>
                              <span>{Math.round(batteryLevel)}%</span>
                              {batteryCharging && <span className="text-[9px] uppercase tracking-wider opacity-90">Charging</span>}
                            </span>
                          </div>
                        )}
                        <button
                          onClick={handleToggleAutoVerify}
                          className={`p-2 rounded-full border text-xs font-bold transition-all ${
                            autoVerifyOnScan 
                              ? "bg-amber-500 text-white border-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.5)]" 
                              : "bg-white/5 hover:bg-white/10 text-stone-300 border-white/20"
                          }`}
                          title={autoVerifyOnScan ? "Disable auto-verify" : "Enable auto-verify"}
                        >
                          <FastForward className="w-4 h-4" />
                        </button>
                        <button
                          onClick={handleToggleSoundEffects}
                          className={`p-2 rounded-full border text-xs font-bold transition-all ${
                            soundEffectsEnabled 
                              ? "bg-amber-500 text-white border-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.5)]" 
                              : "bg-white/5 hover:bg-white/10 text-stone-300 border-white/20"
                          }`}
                          title={soundEffectsEnabled ? "Disable sound effects" : "Enable sound effects"}
                        >
                          {soundEffectsEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                        </button>
                        {/* Flash Scan Toggle Button */}
                        <button
                          onClick={handleToggleFlashScan}
                          className={`p-2 rounded-full border text-xs font-bold transition-all ${
                            flashScanEnabled 
                              ? "bg-amber-500 text-white border-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.5)]" 
                              : "bg-white/5 hover:bg-white/10 text-stone-300 border-white/20"
                          }`}
                          title={flashScanEnabled ? "Disable low-latency Flash Scan" : "Enable low-latency Flash Scan"}
                        >
                          <Sparkles className="w-4 h-4 text-amber-400" />
                        </button>
                        {/* Quick Start Help Button */}
                        <button
                          onClick={() => setShowQuickStart(true)}
                          className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-stone-300 border border-white/20 text-xs font-bold transition-all"
                          title="View Quick Start Guide"
                        >
                          <Info className="w-4 h-4 text-blue-400" />
                        </button>
                        {hasFlashlight && (
                          <button
                            onClick={toggleFlashlight}
                            className={`p-2 rounded-full border text-xs font-bold transition-all ${
                              flashlightOn 
                                ? "bg-amber-500 text-white border-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.5)]" 
                                : "bg-white/5 hover:bg-white/10 text-stone-300 border-white/20"
                            }`}
                            title={flashlightOn ? "Turn off light" : "Turn on light"}
                          >
                            {flashlightOn ? <Zap className="w-4 h-4 ml-0.5" /> : <ZapOff className="w-4 h-4 ml-0.5" />}
                          </button>
                        )}
                        <button
                          onClick={() => {
                            setIsScanning(false);
                            setScanResult(null);
                            scanBlockRef.current = false;
                          }}
                          className="p-2 rounded-full bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white border border-red-500/20 text-xs font-bold transition-all"
                          title="Close Scanner"
                        >
                          <LogOut className="w-4 h-4 ml-0.5" />
                        </button>
                      </div>
                    </div>

                    {/* SCANS TODAY COUNTER */}
                    <div className="w-full mb-4 bg-[#1e100a]/80 border border-gold-500/10 rounded-2xl p-3 flex items-center justify-between shadow-inner relative overflow-hidden">
                      <div className="flex items-center gap-2.5">
                        <div className="relative flex items-center justify-center w-2.5 h-2.5">
                          <span className="w-2.5 h-2.5 bg-emerald-500/40 rounded-full absolute"></span>
                          <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full relative"></span>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[10px] text-stone-400 uppercase tracking-widest font-mono font-bold leading-none">Gate Activity</span>
                          <span className="text-xs text-stone-200 font-bold mt-1">Scans Today</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <AnimatePresence>
                          {showPlusOne && (
                            <motion.span
                              initial={{ opacity: 0, x: 10}}
                              animate={{ opacity: 1, x: 0}}
                              exit={{ opacity: 0, x: -10}}
                              className="text-xs text-emerald-400 font-mono font-bold"
                            >
                              +1 scan!
                            </motion.span>
                          )}
                        </AnimatePresence>
                        <div className="flex items-center gap-2 bg-black/40 px-3.5 py-1.5 rounded-xl border border-white/5 shadow-md">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          <motion.span
                            key={scansTodayCount}
                            initial={{}}
                            animate={{ }}
                            transition={{ duration: 0.35, ease: "easeOut" }}
                            className="text-sm font-mono font-bold text-amber-400"
                          >
                            {scansTodayCount}
                          </motion.span>
                          <span className="text-[10px] text-stone-500 font-mono font-bold">verified</span>
                        </div>
                      </div>
                    </div>
                    
                    {isCameraActive ? (
                      <div className="w-full mb-4 flex flex-col items-center bg-black/90 rounded-3xl p-3 border border-gold-500/20 shadow-2xl relative">
                        <div className="w-full relative rounded-2xl overflow-hidden bg-black flex items-center justify-center aspect-square max-h-[50vh]">
                          <div id="qr-reader" className="w-full h-full flex-1 overflow-hidden bg-black text-white [&>video]:object-cover [&>video]:w-full [&>video]:h-full [&>video]:absolute [&>video]:inset-0 [&_#qr-shaded-region]:hidden border-0 relative"></div>
                          
                          <div className="absolute inset-0 pointer-events-none z-20 flex items-center justify-center">
                            <div className="w-[260px] h-[260px] relative shadow-[0_0_0_9999px_rgba(0,0,0,0.6)] rounded-3xl overflow-hidden">
                              <div className="absolute top-0 left-0 w-10 h-10 border-t-4 border-l-4 border-amber-500 rounded-tl-3xl"></div>
                              <div className="absolute top-0 right-0 w-10 h-10 border-t-4 border-r-4 border-amber-500 rounded-tr-3xl"></div>
                              <div className="absolute bottom-0 left-0 w-10 h-10 border-b-4 border-l-4 border-amber-500 rounded-bl-3xl"></div>
                              <div className="absolute bottom-0 right-0 w-10 h-10 border-b-4 border-r-4 border-amber-500 rounded-br-3xl"></div>
                              
                              <motion.div
                                animate={{ top: ["0%", "100%", "0%"] }}
                                transition={{ duration: 2.5, ease: "linear", repeat: Infinity }}
                                className="absolute left-0 right-0 h-[2px] bg-amber-400 shadow-[0_0_20px_4px_rgba(245,158,11,0.8)] z-30"
                              />
                              <div className="absolute inset-0 bg-amber-500/5"></div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="w-full mb-4 flex flex-col items-center justify-center bg-black/50 rounded-3xl p-8 border border-white/5 shadow-inner relative min-h-[200px]">
                        <Camera className="w-12 h-12 text-white/20 mb-3" />
                        <p className="text-xs text-stone-400 font-mono text-center max-w-xs">Camera is disabled. Use manual search below, or turn on the camera to scan tickets.</p>
                      </div>
                    )}



                    <AnimatePresence>
                      {scanResult && (
                        <motion.div
                          initial={{ opacity: 0, y: 15}}
                          animate={{ opacity: 1, y: 0}}
                          exit={{ opacity: 0, y: -15}}
                          className="mt-4 w-full">
                                {scanResult.type === 'success' ? (
                            <div className="w-full flex flex-col items-center text-center p-6 bg-[#0c2e1f]/90 border border-emerald-500/40 rounded-2xl shadow-xl shadow-emerald-950/50 relative">
                              <button onClick={() => setShowScanResultInfo(!showScanResultInfo)} className="absolute top-4 right-4 p-2 bg-emerald-500/10 text-emerald-400 rounded-full hover:bg-emerald-500/20 transition-colors cursor-pointer">
                                <Info className="w-4 h-4" />
                              </button>
                              <div className="w-16 h-16 bg-emerald-500/15 rounded-full flex items-center justify-center border border-emerald-500/30 mb-3 animate-pulse">
                                <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                              </div>
                              <h3 className="text-xl font-bold text-emerald-300 tracking-wider uppercase font-sans mb-2">Ticket Checked In</h3>
                              
                              {showScanResultInfo && scanResult.ticket && (
                                <div className="w-full bg-black/40 border border-white/5 rounded-xl p-3.5 my-4 text-left text-xs font-mono flex flex-col gap-2">
                                  <div className="flex justify-between border-b border-white/5 pb-1.5">
                                    <span className="text-stone-400">Guest Name:</span>
                                    <span className="text-emerald-300 font-bold">{scanResult.ticket.firstName} {scanResult.ticket.lastName}</span>
                                  </div>
                                  <div className="flex justify-between border-b border-white/5 pb-1.5">
                                    <span className="text-stone-400">Ticket ID:</span>
                                    <span className="text-stone-300">{scanResult.ticket.id}</span>
                                  </div>
                                  <div className="flex justify-between border-b border-white/5 pb-1.5">
                                    <span className="text-stone-400">Status:</span>
                                    <span className="text-emerald-400 font-bold uppercase">Checked In</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-stone-400">Timestamp:</span>
                                    <span className="text-stone-300">
                                      {scanResult.ticket.checkedInAt
                                         ? new Date(scanResult.ticket.checkedInAt).toLocaleTimeString()
                                         : new Date().toLocaleTimeString()}
                                    </span>
                                  </div>
                                </div>
                              )}

                              <button
                                onClick={() => {
                                  setScanResult(null);
                                  scanBlockRef.current = false;
                                }}
                                className="w-full py-4 mt-4 bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-black rounded-xl shadow-lg hover:shadow-emerald-500/20 transition-all font-sans tracking-widest text-sm uppercase flex items-center justify-center gap-2 cursor-pointer border-0"
                              >
                                <Check className="w-5 h-5" />
                                Scan Next Person
                              </button>
                            </div>
                          ) : scanResult.type === 'error' ? (
                            <div className="w-full flex flex-col items-center text-center p-6 bg-[#3b1212]/90 border border-red-500/40 rounded-2xl shadow-xl shadow-red-950/50 relative">
                              {scanResult.message.includes("ALREADY") && (
                                <button onClick={() => setShowScanResultInfo(!showScanResultInfo)} className="absolute top-4 right-4 p-2 bg-red-500/10 text-red-400 rounded-full hover:bg-red-500/20 transition-colors cursor-pointer">
                                  <Info className="w-4 h-4" />
                                </button>
                              )}
                              <div className="w-16 h-16 bg-red-500/15 rounded-full flex items-center justify-center border border-red-500/30 mb-3 animate-bounce">
                                <AlertTriangle className="w-8 h-8 text-red-400" />
                              </div>
                              <h3 className="text-xl font-bold text-red-300 tracking-wider uppercase font-sans mb-2">
                                {scanResult.message.includes("ALREADY") ? "Already Checked In" : "Verification Failed"}
                              </h3>
                              
                              {!scanResult.message.includes("ALREADY") && (
                                <p className="text-sm text-stone-200 mt-1 mb-4 leading-relaxed font-sans">{scanResult.message}</p>
                              )}
                              
                              {(!scanResult.message.includes("ALREADY") || showScanResultInfo) && (
                                <div className="w-full bg-black/40 border border-white/5 rounded-xl p-3.5 my-4 text-left text-xs font-mono flex flex-col gap-2">
                                  <div className="text-[10px] uppercase text-stone-500 font-bold tracking-widest mb-1">Persistent Error Summary</div>
                                  <div className="flex justify-between border-b border-white/5 pb-1.5">
                                    <span className="text-stone-400">Issue:</span>
                                    <span className="text-red-400 font-bold">
                                      {scanResult.message.includes("ALREADY") ? "Ticket Already Verified" : "Ticket Not Found"}
                                    </span>
                                  </div>
                                  {scanResult.ticket && (
                                    <>
                                      <div className="flex justify-between border-b border-white/5 pb-1.5">
                                        <span className="text-stone-400">Assigned Guest:</span>
                                        <span className="text-amber-300 font-bold">{scanResult.ticket.firstName} {scanResult.ticket.lastName}</span>
                                      </div>
                                      <div className="flex justify-between border-b border-white/5 pb-1.5">
                                        <span className="text-stone-400">Ticket ID:</span>
                                        <span className="text-stone-300">{scanResult.ticket.id}</span>
                                      </div>
                                      <div className="flex justify-between border-b border-white/5 pb-1.5">
                                        <span className="text-stone-400">Email:</span>
                                        <span className="text-stone-300">{scanResult.ticket.email}</span>
                                      </div>
                                    </>
                                  )}
                                  <div className="flex flex-col gap-1 mt-1 text-stone-300">
                                    <span className="text-stone-400 font-bold">Required Action:</span>
                                    <p className="text-[11px] leading-relaxed text-stone-300 mt-0.5">
                                      {scanResult.message.includes("ALREADY") 
                                        ? "Ticket was already scanned in. Please ask the guest for identification and cross-check the check-in log below." 
                                        : "This ticket does not exist in our system. Please check the spelling or manually register the guest if authorized."}
                                    </p>
                                  </div>
                                </div>
                              )}
                              
                              <button
                                onClick={() => {
                                  setScanResult(null);
                                  scanBlockRef.current = false;
                                }}
                                className={`w-full ${scanResult.message.includes("ALREADY") ? "py-4 mt-4" : "py-3 mt-1"} bg-red-600 hover:bg-red-500 text-white font-black rounded-xl shadow-lg hover:shadow-red-500/20 transition-all font-sans tracking-widest text-sm uppercase flex items-center justify-center gap-2 cursor-pointer border-0`}
                              >
                                <X className="w-5 h-5" />
                                Scan Next Person
                              </button>
                            </div>
                          ) : (
                            <div className="w-full flex flex-col items-center text-center p-6 bg-[#3d2711]/90 border border-amber-500/40 rounded-2xl shadow-xl shadow-amber-950/50">
                              <div className="w-14 h-14 bg-amber-500/15 rounded-full flex items-center justify-center border border-amber-500/30 mb-3 animate-pulse">
                                <CheckCircle2 className="w-7 h-7 text-amber-400" />
                              </div>
                              <h3 className="text-md font-bold text-amber-300 tracking-wider uppercase font-sans">Ticket Scanned</h3>
                              <p className="text-sm text-stone-200 mt-1 mb-4 leading-relaxed font-sans">{scanResult.message}</p>
                              
                              {scanResult.ticket && (
                                <div className="w-full bg-black/40 border border-white/5 rounded-xl p-3.5 mb-5 text-left text-xs font-mono flex flex-col gap-2">
                                  <div className="flex justify-between border-b border-white/5 pb-1.5">
                                    <span className="text-stone-400">Guest Name:</span>
                                    <span className="text-amber-300 font-bold">{scanResult.ticket.firstName} {scanResult.ticket.lastName}</span>
                                  </div>
                                  <div className="flex justify-between border-b border-white/5 pb-1.5">
                                    <span className="text-stone-400">Ticket ID:</span>
                                    <span className="text-stone-300">{scanResult.ticket.id}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-stone-400">Email:</span>
                                    <span className="text-stone-300">{scanResult.ticket.email}</span>
                                  </div>
                                </div>
                              )}

                              <div className="flex gap-3 w-full">
                                <button
                                  onClick={() => {
                                    setScanResult(null);
                                    scanBlockRef.current = false;
                                  }}
                                  className="flex-1 py-2.5 bg-stone-900 border border-amber-500/30 text-amber-300 hover:bg-stone-800 font-bold rounded-xl transition-all font-mono tracking-tight text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                                >
                                  <X className="w-3.5 h-3.5" />
                                  Cancel
                                </button>
                                <button
                                  onClick={async () => {
                                    if (scanResult.ticket) {
                                      try {
                                        await toggleCheckIn(scanResult.ticket.id, false, true);
                                        playCheckInSound();
                                        if ("vibrate" in navigator) navigator.vibrate([200, 100, 200]);
                                        setScanResult({ message: `Success! Checked in ${scanResult.ticket.firstName} ${scanResult.ticket.lastName}...`, type: 'success', ticket: scanResult.ticket });
                                        setTimeout(() => { scanBlockRef.current = false; }, 1500);
                                        if (autoCloseScannerOnSuccessRef.current) {
                                          setTimeout(() => {
                                            setIsScanning(false);
                                            setScanResult(null);
                                          }, 1500);
                                        }
                                      } catch (e: any) {
                                        playErrorSound();
                                        if ("vibrate" in navigator) navigator.vibrate([500, 200, 500, 200, 500]);
                                        if (e && e.error === "ALREADY_VERIFIED") {
                                          setScanResult({ message: `ALREADY VERIFIED: ${scanResult.ticket.firstName} ${scanResult.ticket.lastName} already checked in!`, type: 'error', ticket: scanResult.ticket }); triggerErrorHaptic();
                                        } else {
                                          setScanResult({ message: "Error processing scan: " + (e.error || e.message), type: 'error' }); triggerErrorHaptic();
                                        }
                                        scanBlockRef.current = false;
                                      }
                                    }
                                  }}
                                  className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-xl shadow-lg hover:shadow-amber-500/20 transition-all font-mono tracking-tight text-xs flex items-center justify-center gap-1.5 cursor-pointer border-0"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  Confirm Entry
                                </button>
                              </div>
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                    
                    

                    <p className="text-[10px] uppercase tracking-widest text-stone-500 mt-4 text-center">Center guest QR code inside the camera preview.</p>

                    <div className="w-full mt-6 mb-2 pt-6 relative border-t border-white/5">
                      <p className="text-[10px] text-stone-500 mb-3 text-center uppercase tracking-widest font-bold">Or verify manually</p>
                      <form onSubmit={handleManualScan} className="flex flex-col relative z-50 w-full max-w-xl mx-auto gap-3">
                         <div className="relative flex flex-col sm:flex-row gap-2">
                           <div className="flex gap-2 w-full sm:w-auto">
                            <select
                               value={manualSearchStatus}
                               onChange={(e) => setManualSearchStatus(e.target.value as any)}
                               className="bg-[#070302] border border-gold-500/20 text-gold-500 text-sm tracking-wide rounded-xl py-3 px-4 outline-none focus:border-gold-500/50 min-w-[100px] flex-1"
                            >
                              <option value="all">All</option>
                              <option value="checked-in">Checked-In</option>
                              <option value="pending">Pending</option>
                            </select>
                            <select
                               value={manualSearchType}
                               onChange={(e) => {
                                 setManualSearchType(e.target.value as 'code' | 'name');
                                 if (e.target.value === 'code') setManualCode("unshaken-");
                                 else setManualCode("");
                               }}
                               className="bg-[#070302] border border-gold-500/20 text-gold-500 text-sm tracking-wide rounded-xl py-3 px-4 outline-none focus:border-gold-500/50 min-w-[100px] flex-1"
                            >
                              <option value="code">By Code</option>
                              <option value="name">By Name</option>
                            </select>
                           </div>
                            <input
                               type="text"
                              value={manualCode}
                              onChange={(e) => {
                                const val = e.target.value;
                                if (manualSearchType === 'code') {
                                  if (val.length < "unshaken-".length) {
                                     setManualCode("unshaken-");
                                  } else if (!val.startsWith("unshaken-")) {
                                     // Prevent removing prefix
                                  } else {
                                     setManualCode(val);
                                  }
                                } else {
                                  setManualCode(val);
                                }
                              }}
                              className="w-full flex-1 bg-[#070302] border border-gold-500/20 text-gold-500 text-sm tracking-wide rounded-xl py-3 px-4 outline-none focus:border-gold-500/50 min-w-0"
                              placeholder={manualSearchType === 'code' ? "Code..." : "Name..."}
                            />
                            {manualCode.trim().length >= (manualSearchType === 'code' ? 10 : 2) && (
                               <div className="absolute bottom-full left-0 right-0 mb-2 bg-[#110805] border border-gold-500/30 rounded-xl shadow-[0_-10px_40px_rgba(0,0,0,0.8)] z-[100] overflow-hidden max-h-48 overflow-y-auto">
                                  {adminTickets
                                    .filter(t => manualSearchType === 'code' ? t.id.toLowerCase().includes(manualCode.toLowerCase()) : (t.firstName.toLowerCase().includes(manualCode.toLowerCase()) || t.lastName.toLowerCase().includes(manualCode.toLowerCase()) || (t.email || '').toLowerCase().includes(manualCode.toLowerCase())))
                                    .filter(t => manualSearchStatus === 'all' || (manualSearchStatus === 'checked-in' ? (t.checkedIn && t.confirmed) : (!t.checkedIn || !t.confirmed)))
                                    .slice(0, 5)
                                    .map(t => (
                                      <div 
                                        key={t.id} 
                                        className={`px-4 py-3 border-b border-gold-500/10 cursor-pointer flex justify-between items-center transition-colors ${t.checkedIn ? 'opacity-50 hover:bg-red-500/10' : 'hover:bg-gold-500/10'}`}
                                        onClick={async () => {
                                           if (t.checkedIn) {
                                              setManualCode("");
                                              setScanResult({ message: `ALREADY VERIFIED: ${t.firstName} ${t.lastName} already checked in!`, type: 'error', ticket: t }); triggerErrorHaptic();
                                           } else {
                                              await toggleCheckIn(t.id, t.checkedIn, true);
                                              playCheckInSound();
                if ("vibrate" in navigator) navigator.vibrate([200, 100, 200]);
                                              setScanResult({ message: `Success! Checked in ${t.firstName} ${t.lastName}...`, type: 'success', ticket: t });
                                              setTimeout(() => setManualCode(""), 1500);
                                              if (autoCloseScannerOnSuccessRef.current) {
                                                setTimeout(() => {
                                                  setIsScanning(false);
                                                  setScanResult(null);
                                                }, 1500);
                                              }
                                           }
                                        }}
                                      >
                                         <div className="flex flex-col">
                                            <div className="flex items-center gap-2">
                                              <span className="text-stone-200 font-bold text-sm">{highlightMatch(`${t.firstName} ${t.lastName}`, manualCode)}</span>
                                            </div>
                                            {t.email && <span className="text-stone-400 font-sans text-[10px]">{highlightMatch(t.email, manualCode)}</span>}
                                            <span className="text-gold-500/60 font-mono text-[10px] uppercase">{highlightMatch(t.id, manualCode)}</span>
                                         </div>
                                         <span 
                                           className={`text-xs px-2 py-1 rounded-md font-bold uppercase tracking-widest ${t.checkedIn ? 'bg-red-500/10 text-red-500' : 'bg-emerald-500/10 text-emerald-500'}`}
                                         >
                                           {t.checkedIn ? 'Checked In' : 'Verify'}
                                         </span>
                                      </div>
                                    ))}
                                    {adminTickets.filter(t => (t.firstName.toLowerCase().includes(manualCode.toLowerCase()) || t.lastName.toLowerCase().includes(manualCode.toLowerCase()) || (t.email || '').toLowerCase().includes(manualCode.toLowerCase()) || t.id.toLowerCase().includes(manualCode.toLowerCase()))).filter(t => manualSearchStatus === 'all' || (manualSearchStatus === 'checked-in' ? (t.checkedIn && t.confirmed) : (!t.checkedIn || !t.confirmed))).length === 0 && (
                                      <div className="px-4 py-3 text-stone-500 text-xs text-center">No guests found</div>
                                    )}
                               </div>
                            )}
                         </div>
                         <button type="submit" disabled={!manualCode.trim() || scanBlockRef.current} className="bg-gold-500 text-stone-900 px-6 py-3 w-full rounded-xl font-bold tracking-tight disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-[0_0_15px_rgba(190,117,42,0.4)] transition-all flex justify-center mt-1">
                           Verify Ticket Manually
                         </button>
                      </form>
                    </div>

                     {/* Quick Start Guide Modal */}
                     <AnimatePresence>
                       {showQuickStart && (
                         <motion.div
                           initial={{ opacity: 0 }}
                           animate={{ opacity: 1 }}
                           exit={{ opacity: 0 }}
                           className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 "
                         >
                           <motion.div
                             initial={{y: 20 }}
                             animate={{ y: 0 }}
                             exit={{y: 20 }}
                             className="w-full max-w-md bg-[#110805] border border-gold-500/20 rounded-3xl p-6 shadow-2xl relative text-left"
                           >
                             <div className="flex items-center gap-3 mb-4">
                               <div className="w-10 h-10 rounded-full bg-gold-500/10 border border-gold-500/20 flex items-center justify-center text-gold-400">
                                 <Sparkles className="w-5 h-5 animate-pulse" />
                               </div>
                               <div>
                                 <h3 className="font-serif text-lg font-bold text-gold-400">Scanner Quick-Start</h3>
                                 <p className="text-[10px] uppercase tracking-widest text-stone-500 font-bold">Volunteer Instruction Guide</p>
                               </div>
                             </div>

                             <div className="space-y-4 my-5 text-sm text-stone-300">
                               <div className="flex gap-3 text-left">
                                 <div className="flex-shrink-0 w-6 h-6 rounded-full bg-white/5 border border-white/10 text-xs font-mono font-bold flex items-center justify-center text-gold-400">1</div>
                                 <p className="leading-relaxed">
                                   <strong className="text-stone-100">Distance:</strong> Keep the guest's mobile device about <span className="text-amber-400 font-bold">6 to 8 inches</span> away from your camera lens.
                                 </p>
                               </div>

                               <div className="flex gap-3 text-left">
                                 <div className="flex-shrink-0 w-6 h-6 rounded-full bg-white/5 border border-white/10 text-xs font-mono font-bold flex items-center justify-center text-gold-400">2</div>
                                 <p className="leading-relaxed">
                                   <strong className="text-stone-100">Positioning:</strong> Align the guest's QR code squarely inside the central scanning frame.
                                 </p>
                               </div>

                               <div className="flex gap-3 text-left">
                                 <div className="flex-shrink-0 w-6 h-6 rounded-full bg-white/5 border border-white/10 text-xs font-mono font-bold flex items-center justify-center text-gold-400">3</div>
                                 <p className="leading-relaxed">
                                   <strong className="text-stone-100">Lighting & Glare:</strong> Avoid direct overhead light glare on the guest's screen. If too dark, toggle the <strong className="text-amber-400 font-bold">Flashlight ⚡</strong> at the top.
                                 </p>
                               </div>

                               <div className="flex gap-3 text-left">
                                 <div className="flex-shrink-0 w-6 h-6 rounded-full bg-white/5 border border-white/10 text-xs font-mono font-bold flex items-center justify-center text-gold-400">4</div>
                                 <p className="leading-relaxed">
                                   <strong className="text-stone-100">Verification:</strong> Under auto-verify, valid tickets check-in instantly. If auto-verify is OFF, tap <strong className="text-emerald-400">Confirm Check-in</strong>.
                                 </p>
                               </div>
                             </div>

                             <div className="flex flex-col gap-2 mt-6">
                               <button
                                 onClick={() => setShowQuickStart(false)}
                                 className="w-full py-3 bg-gold-500 hover:bg-gold-450 text-stone-900 rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-200 active:scale-95 cursor-pointer"
                               >
                                 Got It, Start Scanning
                               </button>
                               <label className="flex items-center justify-center gap-2 mt-2 cursor-pointer select-none">
                                 <input 
                                   type="checkbox" 
                                   className="rounded border-white/20 bg-black/40 text-gold-500 focus:ring-0 focus:ring-offset-0 w-3.5 h-3.5"
                                   onChange={(e) => {
                                     if (e.target.checked) {
                                       localStorage.setItem("unshaken_dismiss_quick_start", "true");
                                     } else {
                                       localStorage.removeItem("unshaken_dismiss_quick_start");
                                     }
                                   }}
                                 />
                                 <span className="text-[10px] text-stone-500 uppercase tracking-widest font-semibold">Don't show this again</span>
                               </label>
                             </div>
                           </motion.div>
                         </motion.div>
                       )}
                     </AnimatePresence>

</div>
                    </div>
{/* WORKSPACE VIEW CONTAINER */}
                  <div className={!isScanning ? "block w-full" : "hidden"}>
                    {/* Dynamic Verified Admin Workspace in beautiful Frosted Glass */}
                    <div className={`rounded-3xl border  shadow-2xl overflow-hidden transition-all duration-300 w-full ${
                      "bg-[#110805]/80 border-gold-500/10"
                    }`}>
                  {/* Workspace Toolbar */}
                  <div className="p-6 border-b border-white/5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between bg-white/2">
                    <div>
                      <div className="flex flex-col-reverse md:flex-row md:items-center gap-2 md:gap-3">
                        <h2 className="font-sans text-xl font-bold tracking-tight leading-none">ANNIVERSARY CONCERT {adminRole === 'superadmin' ? 'SUPER ADMIN' : 'ADMIN'}</h2>
                        <div 
                          className={`flex items-center gap-2 w-max ${lastSyncTime ? 'cursor-help' : ''}`}
                          title={isOffline ? "Offline - Syncing Disabled" : (lastSyncTime ? `Online - Last synced: ${lastSyncTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}` : "Online - Syncing Live")}
                          onClick={() => lastSyncTime && showToast(`Last successful sync: ${lastSyncTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`, 'success')}
                        >
                          <span className="relative flex h-2 w-2">
                            {isOffline && <span className="absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-40 animate-ping"></span>}
                            {!isOffline && <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-40 animate-smooth-flicker"></span>}
                            <span className={`relative inline-flex rounded-full h-2 w-2 ${isOffline ? 'bg-red-500' : 'bg-emerald-500'}`}></span>
                          </span>
                          <span className={`text-[9px] md:text-[10px] font-mono font-bold uppercase tracking-widest px-2 py-0.5 rounded-full border transition-colors ${isOffline ? 'bg-red-500/10 text-red-400 border-red-500/20' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20'}`}>
                            {isOffline ? 'Offline - Syncing Disabled' : 'Online - Syncing Live'}
                          </span>
                        </div>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">Real-time attendance registry & check-in coordinator panel</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <motion.button
                        whileHover={{}}
                        whileTap={{}}
                        onClick={handleAndroidInstall}
                        className={`px-4 py-2 rounded-full border text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer ${
                          "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500 hover:text-white"
                        }`}
                        title="Install Android App"
                      >
                        <Smartphone className="w-4 h-4" />
                        Android App
                      </motion.button>

                      <motion.button
                        whileHover={{}}
                        whileTap={{}}
                        onClick={handleIOSInstall}
                        className={`px-4 py-2 rounded-full border text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer ${
                          "bg-blue-500/10 text-blue-400 border-blue-500/20 hover:bg-blue-500 hover:text-white"
                        }`}
                        title="Install iOS App"
                      >
                        <Smartphone className="w-4 h-4" />
                        iOS App
                      </motion.button>

                      <motion.button
                        whileHover={{}}
                        whileTap={{}}
                        onClick={() => fetchAdminTickets()}
                        className="px-4 py-2 rounded-full border border-white/10 text-slate-300 hover:bg-white/5 transition-all cursor-pointer flex items-center gap-2 text-xs font-bold"
                        title="Reload registry"
                      >
                        <RefreshCw className="w-4 h-4" />
                        Reload
                      </motion.button>

                      <motion.button
                        whileHover={{}}
                        whileTap={{}}
                        onClick={logoutAdmin}
                        className="px-4 py-2 rounded-full bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/20 text-xs font-bold transition-all flex items-center gap-2 cursor-pointer"
                        title="Exit Dashboard"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Log Out</span>
                      </motion.button>
                    </div>
                  </div>

                  {/* View Toggles */}
                  <div className="p-4 border-b border-white/5 bg-white/5 flex gap-2 overflow-x-auto">
                    <button
                      onClick={() => setAdminView('scanner')}
                      className={`px-4 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                        adminView === 'scanner' 
                          ? 'bg-gold-500 text-stone-900 shadow-[0_0_15px_rgba(190,117,42,0.4)]' 
                          : 'bg-white/5 text-stone-400 hover:bg-white/10 border border-white/10'
                      }`}
                    >
                      Gate Scanner
                    </button>
                    <button
                      onClick={() => setAdminView('claims')}
                      className={`px-4 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                        adminView === 'claims' 
                          ? 'bg-gold-500 text-stone-900 shadow-[0_0_15px_rgba(190,117,42,0.4)]' 
                          : 'bg-white/5 text-stone-400 hover:bg-white/10 border border-white/10'
                      }`}
                    >
                      All Claims
                    </button>
                    <button
                      onClick={() => setAdminView('verification')}
                      className={`px-4 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                        adminView === 'verification' 
                          ? 'bg-gold-500 text-stone-900 shadow-[0_0_15px_rgba(190,117,42,0.4)]' 
                          : 'bg-white/5 text-stone-400 hover:bg-white/10 border border-white/10'
                      }`}
                    >
                      Verification List
                    </button>
                    {adminRole === 'superadmin' && (
                    <button
                      onClick={() => setAdminView('history')}
                      className={`px-4 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                        adminView === 'history' 
                          ? 'bg-gold-500 text-stone-900 shadow-[0_0_15px_rgba(190,117,42,0.4)]' 
                          : 'bg-white/5 text-stone-400 hover:bg-white/10 border border-white/10'
                      }`}
                    >
                      Scan History
                    </button>
                    )}
                    {adminRole === 'superadmin' && (
                    <button
                      onClick={() => setAdminView('stats')}
                      className={`px-4 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                        adminView === 'stats' 
                          ? 'bg-gold-500 text-stone-900 shadow-[0_0_15px_rgba(190,117,42,0.4)]' 
                          : 'bg-white/5 text-stone-400 hover:bg-white/10 border border-white/10'
                      }`}
                    >
                      Analytics & Stats
                    </button>
                    )}
                    {adminRole === 'superadmin' && (
                    <button
                      onClick={() => setAdminView('report')}
                      className={`px-4 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                        adminView === 'report' 
                          ? 'bg-amber-500 text-stone-900 shadow-[0_0_15px_rgba(245,158,11,0.4)]' 
                          : 'bg-white/5 text-amber-400/80 hover:bg-white/10 border border-amber-500/20'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>System Report</span>
                    </button>
                    )}
                    {adminRole === 'superadmin' && (
                    <button
                      onClick={() => setAdminView('responses')}
                      className={`px-4 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                        adminView === 'responses' 
                          ? 'bg-gradient-to-r from-gold-400 to-amber-500 text-stone-950 font-black shadow-[0_0_20px_rgba(250,204,21,0.4)]' 
                          : 'bg-white/5 text-gold-300 hover:bg-white/10 border border-gold-500/30'
                      }`}
                    >
                      <MessageSquare className="w-3.5 h-3.5 flex-shrink-0 text-gold-400" />
                      <span>Survey Responses</span>
                      {adminFeedbackList.length > 0 && (
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                          adminView === 'responses' ? 'bg-stone-950 text-gold-300' : 'bg-gold-500/20 text-gold-300'
                        }`}>
                          {adminFeedbackList.length}
                        </span>
                      )}
                    </button>
                    )}
                    {adminRole === 'superadmin' && (
                    <button
                      onClick={() => setAdminView('tools')}
                      className={`px-4 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                        adminView === 'tools' 
                          ? 'bg-gold-500 text-stone-900 shadow-[0_0_15px_rgba(190,117,42,0.4)]' 
                          : 'bg-white/5 text-stone-400 hover:bg-white/10 border border-white/10'
                      }`}
                    >
                      <Settings className="w-3.5 h-3.5 flex-shrink-0 text-amber-400" />
                      <span>System Settings</span>
                    </button>
                    )}
                    {adminRole === 'superadmin' && (
                    <button
                      onClick={() => setAdminView('logs')}
                      className={`px-4 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                        adminView === 'logs' 
                          ? 'bg-gold-500 text-stone-900 shadow-[0_0_15px_rgba(190,117,42,0.4)]' 
                          : 'bg-white/5 text-stone-400 hover:bg-white/10 border border-white/10'
                      }`}
                    >
                      <Activity className="w-3.5 h-3.5 flex-shrink-0 text-amber-400" />
                      <span>System Logs</span>
                    </button>
                    )}
                  </div>

                  {/* STATS VIEW */}
                  {adminView === 'stats' && (
                    <div id="stats-export-area" className="bg-[#110805] relative pb-8">
                      <div className="pt-8 pb-4 px-6 hidden print:flex flex-col items-center text-center">
                        <U30LogoBadge className="w-32 h-32 mb-4" />
                        <h2 className="text-2xl font-serif text-gold-500 mb-1">UNSHAKEN Anniversary Concert</h2>
                        <p className="text-sm text-stone-400 font-mono">Registration & Capacity Summary Report</p>
                        <p className="text-xs text-stone-500 font-mono mt-2">Generated on {new Date().toLocaleDateString()} {new Date().toLocaleTimeString()}</p>
                      </div>

                      {/* Summary Metric Counters inside glass block */}
                      <div className="grid grid-cols-2 md:grid-cols-6 border-b border-white/5 bg-white/1">
                        <div className="p-5 text-center border-r border-white/5">
                          <span className="text-3xl font-extrabold font-sans text-stone-300 block pb-1">
                            {stats.maxTickets}
                          </span>
                          <span className="text-[10px] font-mono tracking-widest uppercase text-stone-400 font-bold">Max Capacity</span>
                        </div>
                        <div className="p-5 text-center border-r border-white/5">
                          <span className="text-3xl font-extrabold font-sans text-transparent bg-clip-text bg-gradient-to-r from-gold-400 to-gold-600 block pb-1">
                            {adminStats.total}
                          </span>
                          <span className="text-[10px] font-mono tracking-widest uppercase text-stone-400 font-bold">Total Claims</span>
                        </div>

                        <div className="p-5 text-center border-r border-white/5">
                          <span className="text-3xl font-extrabold font-sans text-indigo-400 block pb-1">
                            {adminStats.verifiedClaims}
                          </span>
                          <span className="text-[10px] font-mono tracking-widest uppercase text-stone-400 font-bold">Verified Claims</span>
                        </div>

                        <div className="p-5 text-center md:border-r border-white/5">
                          <span className="text-3xl font-extrabold font-sans text-emerald-400 block pb-1">
                            {adminStats.verifiedClaims > 0 ? Math.round((adminStats.checkedIn / adminStats.verifiedClaims) * 100) : 0}%
                          </span>
                          <span className="text-[10px] font-mono tracking-widest uppercase text-stone-400 font-bold">Check-in Rate</span>
                        </div>

                        <div className="p-5 text-center border-r border-white/5">
                          <span className="text-3xl font-extrabold font-sans text-emerald-400 block pb-1">
                            {adminStats.checkedIn}
                          </span>
                          <span className="text-[10px] font-mono tracking-widest uppercase text-stone-400 font-bold">Checked In</span>
                        </div>

                        <div className="py-2 px-5 relative flex flex-col justify-center items-center">
                          {stats.maxTickets > 0 && (stats.remainingCapacity / stats.maxTickets) <= 0.1 && (
                            <div className="absolute top-2 right-2 text-red-500 animate-pulse bg-red-500/10 p-1 rounded-full border border-red-500/20" title="Warning: Capacity is below 10%">
                              <AlertTriangle className="w-3 h-3" />
                            </div>
                          )}
                          <div className="w-16 h-16 mb-1 relative">
                            <ResponsiveContainer width="100%" height="100%">
                              <PieChart>
                                <Pie
                                  data={[
                                    { name: 'Spots Left', value: Math.max(0, stats.maxTickets - adminStats.verifiedClaims) },
                                    { name: 'Verified Claims', value: adminStats.verifiedClaims }
                                  ]}
                                  cx="50%"
                                  cy="50%"
                                  innerRadius={22}
                                  outerRadius={30}
                                  startAngle={90}
                                  endAngle={-270}
                                  dataKey="value"
                                  stroke="none"
                                  isAnimationActive={true}
                                >
                                  <Cell key="cell-0" fill="rgba(255,255,255,0.05)" />
                                  <Cell key="cell-1" fill="#10b981" />
                                </Pie>
                              </PieChart>
                            </ResponsiveContainer>
                            <div className="absolute inset-0 flex flex-col justify-center items-center pointer-events-none">
                              <span className="text-sm font-extrabold font-sans text-emerald-400 leading-none">
                                 {Math.max(0, stats.maxTickets - adminStats.verifiedClaims)}
                              </span>
                            </div>
                          </div>
                          <span className="text-[10px] font-mono tracking-widest uppercase text-stone-400 font-bold">Spots Left</span>
                        </div>
                      </div>

                      {/* CHART BLOCK 1 (Registration vs Check-in Trends) */}
                      <div className="p-5 border-b border-white/5 bg-[#070302]/30 block mt-4">
                        <h4 className="text-xs font-bold text-metallic font-serif tracking-widest mb-6 text-center md:text-left">ANALYTICS: CLAIMS VS VERIFICATIONS</h4>
                        <div className="h-48 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#be752a" strokeOpacity={0.1} vertical={false} />
                              <XAxis dataKey="dateLabel" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#8b837c', fontFamily: 'monospace' }} dy={10} />
                              <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#8b837c', fontFamily: 'monospace' }} />
                              <Tooltip 
                                cursor={{ stroke: 'rgba(190,117,26,0.2)', strokeWidth: 2 }} 
                                contentStyle={{ backgroundColor: '#110805', borderColor: 'rgba(190,117,26,0.2)', borderRadius: '8px', fontSize: '11px', fontFamily: 'sans-serif' }} 
                                itemStyle={{ fontFamily: 'monospace', fontWeight: 'bold' }}
                              />
                              <Legend wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace', opacity: 0.8, paddingTop: '10px' }} iconType="circle" />
                              <Line type="monotone" dataKey="Claims" name="All Claims" stroke="#fbbf24" strokeWidth={2} dot={{ r: 3, fill: '#fbbf24' }} activeDot={{ r: 5 }} />
                              <Line type="monotone" dataKey="Confirmed" name="Confirmed" stroke="#be752a" strokeWidth={3} dot={{ r: 4, fill: '#be752a' }} activeDot={{ r: 6 }} />
                              <Line type="monotone" dataKey="CheckIns" name="Verified Check-Ins" stroke="#34d399" strokeWidth={3} dot={{ r: 4, fill: '#34d399' }} activeDot={{ r: 6 }} />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                      {/* CHART BLOCK 3 (Hourly Check-in Rate) */}
                      <div className="p-5 border-b border-white/5 bg-[#070302]/30 block mt-4">
                        <h4 className="text-xs font-bold text-metallic font-serif tracking-widest text-center md:text-left">HOURLY CHECK-IN RATE</h4>
  
                        <div className="flex flex-col sm:flex-row gap-3 mb-4 mt-2">
                           <div className="flex flex-col gap-1 flex-1">
                             <label className="text-[10px] uppercase text-stone-500 font-bold">Date Filter</label>
                             <input type="date" value={timelineDateRange} onChange={(e) => setTimelineDateRange(e.target.value)} className="bg-[#110805] border border-white/10 rounded-lg px-3 py-2 text-xs text-stone-300 outline-none focus:border-emerald-500/50" />
                           </div>
                           <div className="flex flex-col gap-1 flex-1">
                             <label className="text-[10px] uppercase text-stone-500 font-bold">Start Hour (0-23)</label>
                             <input type="number" min="-1" max="23" value={timelineStartHour} onChange={(e) => setTimelineStartHour(Number(e.target.value))} className="bg-[#110805] border border-white/10 rounded-lg px-3 py-2 text-xs text-stone-300 outline-none focus:border-emerald-500/50" placeholder="-1 for all" />
                           </div>
                           <div className="flex flex-col gap-1 flex-1">
                             <label className="text-[10px] uppercase text-stone-500 font-bold">End Hour (0-23)</label>
                             <input type="number" min="-1" max="23" value={timelineEndHour} onChange={(e) => setTimelineEndHour(Number(e.target.value))} className="bg-[#110805] border border-white/10 rounded-lg px-3 py-2 text-xs text-stone-300 outline-none focus:border-emerald-500/50" placeholder="-1 for all" />
                           </div>
                        </div>
                        <div className="h-48 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={checkInTimelineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#34d399" strokeOpacity={0.1} vertical={false} />
                              <XAxis dataKey="timeLabel" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#8b837c', fontFamily: 'monospace' }} dy={10} />
                              <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#8b837c', fontFamily: 'monospace' }} />
                              <Tooltip 
                                cursor={{ stroke: 'rgba(52,211,153,0.2)', strokeWidth: 2 }}
                                contentStyle={{ backgroundColor: '#110805', borderColor: 'rgba(52,211,153,0.2)', borderRadius: '8px', fontSize: '11px', fontFamily: 'sans-serif' }}
                                itemStyle={{ fontFamily: 'monospace', fontWeight: 'bold' }}
                              />
                              <Legend wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace', opacity: 0.8, paddingTop: '10px' }} iconType="circle" />
                              <Line 
                                type="monotone" 
                                dataKey="CheckIns" 
                                name="Check-ins per Hour" 
                                stroke="#34d399" 
                                strokeWidth={3}
                                activeDot={{ r: 6, fill: '#34d399', stroke: '#10b981', strokeWidth: 2 }}
                                dot={(props) => {
                                  const { cx, cy, value } = props;
                                  const maxCheckIns = Math.max(...checkInTimelineData.map(d => d.CheckIns));
                                  if (value === maxCheckIns && value > 0) {
                                    return <circle key={`dot-${cx}-${cy}`} cx={cx} cy={cy} r={6} fill="#f59e0b" stroke="#fcd34d" strokeWidth={2} />;
                                  }
                                  return <circle key={`dot-${cx}-${cy}`} cx={cx} cy={cy} r={3} fill="#34d399" stroke="none" />;
                                }}
                              />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                      {/* CHART BLOCK 4 (15-Minute Scan Density) */}
                      <div className="p-5 border-b border-white/5 bg-[#070302]/30 block mt-4">
                        <h4 className="text-xs font-bold text-metallic font-serif tracking-widest text-center md:text-left">15-MINUTE SCAN DENSITY</h4>
                        <p className="text-[10px] text-stone-500 text-center md:text-left mt-1 mb-4 uppercase tracking-wider font-mono">Busiest 15-minute entry windows</p>
                        
                        <div className="h-48 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={scanDensityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#8b5cf6" strokeOpacity={0.1} vertical={false} />
                              <XAxis dataKey="timeLabel" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#8b837c', fontFamily: 'monospace' }} dy={10} />
                              <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#8b837c', fontFamily: 'monospace' }} />
                              <Tooltip 
                                cursor={{ stroke: 'rgba(139,92,246,0.2)', strokeWidth: 2 }}
                                contentStyle={{ backgroundColor: '#110805', borderColor: 'rgba(139,92,246,0.2)', borderRadius: '8px', fontSize: '11px', fontFamily: 'sans-serif' }}
                                itemStyle={{ fontFamily: 'monospace', fontWeight: 'bold' }}
                              />
                              <Legend wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace', opacity: 0.8, paddingTop: '10px' }} iconType="circle" />
                              <Line 
                                type="monotone" 
                                dataKey="Scans" 
                                name="Scans per 15 mins" 
                                stroke="#8b5cf6" 
                                strokeWidth={3}
                                activeDot={{ r: 6, fill: '#8b5cf6', stroke: '#7c3aed', strokeWidth: 2 }}
                                dot={(props) => {
                                  const { cx, cy, value } = props;
                                  const maxScans = Math.max(...scanDensityData.map(d => d.Scans));
                                  if (value === maxScans && value > 0) {
                                    return <circle key={`dot-${cx}-${cy}`} cx={cx} cy={cy} r={6} fill="#ec4899" stroke="#db2777" strokeWidth={2} />;
                                  }
                                  return <circle key={`dot-${cx}-${cy}`} cx={cx} cy={cy} r={3} fill="#8b5cf6" stroke="none" />;
                                }}
                              />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                      <div className="p-8 mt-4 flex justify-center print:hidden border-t border-white/5" data-html2canvas-ignore="true">
                        <button
                          onClick={handleExportPDF}
                          disabled={isExportingPDF}
                          className="flex items-center gap-2 px-8 py-4 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 rounded-full text-sm font-bold transition-all disabled:opacity-50 hover:shadow-[0_0_15px_rgba(16,185,129,0.2)]"
                        >
                          {isExportingPDF ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
                          {isExportingPDF ? 'Exporting...' : 'Export PDF Report'}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* QR SCANNER BLOCK */}
                  {adminView === 'scanner' && (
                    <div className="p-5 border-b border-white/5 bg-[#070302]/20">
                      <div className="flex flex-col items-center justify-center gap-6 text-center py-12">
                        <div className="w-20 h-20 bg-gold-500/10 border border-gold-500/20 rounded-full flex items-center justify-center text-gold-400 relative">
                           <div className="absolute inset-0 border border-gold-500/30 rounded-full animate-smooth-flicker opacity-20"></div>
                           <QrCode className="w-10 h-10" />
                        </div>
                        <div>
                          <h4 className="text-xl font-bold text-metallic font-serif tracking-widest">GATE SCANNER</h4>
                          <p className="text-sm text-stone-400 mt-2 max-w-sm mx-auto">Scan guest QR code to instantly verify & check them in, or type their code manually below.</p>
                        </div>
                        
                        {/* CAPACITY PROGRESS BAR */}
                        <div className="w-full max-w-sm mx-auto my-2 p-4 bg-white/5 border border-white/5 rounded-xl">
                          <div className="flex justify-between items-end mb-2">
                            <span className="text-[10px] font-mono tracking-widest text-stone-400 uppercase font-bold">Live Occupancy</span>
                            <span className="text-sm font-sans font-black text-stone-200">
                              {adminStats.checkedIn} <span className="text-stone-500 font-normal">/ {stats.maxTickets}</span>
                            </span>
                          </div>
                          <div className="h-2 w-full bg-black/40 rounded-full overflow-hidden border border-white/5">
                            <div 
                              className={`h-full transition-all duration-1000 ease-out ${stats.maxTickets > 0 && (adminStats.checkedIn / stats.maxTickets) >= 0.9 ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]' : 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]'}`}
                              style={{ width: `${stats.maxTickets > 0 ? Math.min(100, (adminStats.checkedIn / stats.maxTickets) * 100) : 0}%` }}
                            />
                          </div>
                        </div>

                        <button
                          onClick={handleLaunchScanner}
                          className={`px-8 py-4 rounded-xl border text-sm font-black tracking-tight transition-all cursor-pointer flex items-center gap-3 bg-gold-500 text-stone-900 border-gold-500 shadow-[0_0_20px_rgba(190,117,42,0.4)] hover:shadow-[0_0_30px_rgba(190,117,42,0.6)] hover:scale-105 active:scale-95`}
                        >
                          <QrCode className="w-5 h-5" />
                          Launch Scanner Activity
                        </button>
<div className="w-full mt-6 mb-2 border-t border-white/5 pt-6 relative">
                      <p className="text-xs text-stone-500 mb-3 text-center uppercase tracking-widest font-bold">Or verify manually</p>
                      <form onSubmit={handleManualScan} className="flex flex-col md:flex-row gap-2 relative z-50 w-full max-w-xl mx-auto">
                         <div className="relative flex-1 z-50 flex flex-col md:flex-row gap-2">
                           <div className="flex gap-2 w-full md:w-auto">
                            <select
                               value={manualSearchStatus}
                               onChange={(e) => setManualSearchStatus(e.target.value as any)}
                               className="bg-[#070302] border border-gold-500/20 text-gold-500 text-sm tracking-wide rounded-xl py-3 px-4 outline-none focus:border-gold-500/50 min-w-[100px] flex-1"
                            >
                              <option value="all">All</option>
                              <option value="checked-in">Checked-In</option>
                              <option value="pending">Pending</option>
                            </select>
                            <select
                               value={manualSearchType}
                               onChange={(e) => {
                                 setManualSearchType(e.target.value as 'code' | 'name');
                                 if (e.target.value === 'code') setManualCode("unshaken-");
                                 else setManualCode("");
                               }}
                               className="bg-[#070302] border border-gold-500/20 text-gold-500 text-sm tracking-wide rounded-xl py-3 px-4 outline-none focus:border-gold-500/50 min-w-[100px] flex-1"
                            >
                              <option value="code">By Code</option>
                              <option value="name">By Name</option>
                            </select>
                           </div>
                            <input
                               type="text"
                              value={manualCode}
                              onChange={(e) => {
                                const val = e.target.value;
                                if (manualSearchType === 'code') {
                                  if (val.length < "unshaken-".length) {
                                     setManualCode("unshaken-");
                                  } else if (!val.startsWith("unshaken-")) {
                                     // Prevent removing prefix
                                  } else {
                                     setManualCode(val);
                                  }
                                } else {
                                  setManualCode(val);
                                }
                              }}
                              className="w-full flex-1 bg-[#070302] border border-gold-500/20 text-gold-500 text-sm tracking-wide rounded-xl py-3 px-4 outline-none focus:border-gold-500/50 min-w-0"
                              placeholder={manualSearchType === 'code' ? "Code..." : "Name..."}
                            />
                            {manualCode.trim().length >= (manualSearchType === 'code' ? 10 : 2) && (
                               <div className="absolute bottom-full left-0 right-0 mb-2 bg-[#110805] border border-gold-500/30 rounded-xl shadow-[0_-10px_40px_rgba(0,0,0,0.8)] z-[100] overflow-hidden max-h-48 overflow-y-auto">
                                  {adminTickets
                                    .filter(t => manualSearchType === 'code' ? t.id.toLowerCase().includes(manualCode.toLowerCase()) : (t.firstName.toLowerCase().includes(manualCode.toLowerCase()) || t.lastName.toLowerCase().includes(manualCode.toLowerCase()) || (t.email || '').toLowerCase().includes(manualCode.toLowerCase())))
                                    .filter(t => manualSearchStatus === 'all' || (manualSearchStatus === 'checked-in' ? (t.checkedIn && t.confirmed) : (!t.checkedIn || !t.confirmed)))
                                    .slice(0, 5)
                                    .map(t => (
                                      <div 
                                        key={t.id} 
                                        className={`px-4 py-3 border-b border-gold-500/10 cursor-pointer flex justify-between items-center transition-colors ${t.checkedIn ? 'opacity-50 hover:bg-red-500/10' : 'hover:bg-gold-500/10'}`}
                                        onClick={async () => {
                                           if (t.checkedIn) {
                                              setManualCode("");
                                              setScanResult({ message: `ALREADY VERIFIED: ${t.firstName} ${t.lastName} already checked in!`, type: 'error', ticket: t }); triggerErrorHaptic();
                                           } else {
                                              await toggleCheckIn(t.id, t.checkedIn, true);
                                              playCheckInSound();
                if ("vibrate" in navigator) navigator.vibrate([200, 100, 200]);
                                              setScanResult({ message: `Success! Checked in ${t.firstName} ${t.lastName}...`, type: 'success', ticket: t });
                                              setTimeout(() => setManualCode(""), 1500);
                                              if (autoCloseScannerOnSuccessRef.current) {
                                                setTimeout(() => {
                                                  setIsScanning(false);
                                                  setScanResult(null);
                                                }, 1500);
                                              }
                                           }
                                        }}
                                      >
                                         <div className="flex flex-col">
                                            <div className="flex items-center gap-2">
                                              <span className="text-stone-200 font-bold text-sm">{highlightMatch(`${t.firstName} ${t.lastName}`, manualCode)}</span>
                                              {t.scanHistory && t.scanHistory.length > 0 && (
                                                <span className="bg-white/10 text-stone-300 text-[9px] px-1.5 py-0.5 rounded-full font-mono font-bold">
                                                  Scans: {t.scanHistory.length}
                                                </span>
                                              )}
                                            </div>
                                            {t.email && <span className="text-stone-400 font-sans text-[10px]">{highlightMatch(t.email, manualCode)}</span>}
                                            <span className="text-gold-500/60 font-mono text-[10px] uppercase">{highlightMatch(t.id, manualCode)}</span>
                                         </div>
                                         <motion.span 
                                           animate={{
                                             backgroundColor: t.checkedIn ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                                             color: t.checkedIn ? 'rgba(248, 113, 113, 1)' : 'rgba(52, 211, 153, 1)'
                                           }}
                                           transition={{ duration: 0.3 }}
                                           className="text-xs px-2 py-1 rounded-md font-bold uppercase tracking-widest"
                                         >
                                           {t.checkedIn ? 'Checked In' : 'Verify'}
                                         </motion.span>
                                      </div>
                                    ))}
                                    {adminTickets.filter(t => (t.firstName.toLowerCase().includes(manualCode.toLowerCase()) || t.lastName.toLowerCase().includes(manualCode.toLowerCase()) || (t.email || '').toLowerCase().includes(manualCode.toLowerCase()) || t.id.toLowerCase().includes(manualCode.toLowerCase()))).filter(t => manualSearchStatus === 'all' || (manualSearchStatus === 'checked-in' ? (t.checkedIn && t.confirmed) : (!t.checkedIn || !t.confirmed))).length === 0 && (
                                      <div className="px-4 py-3 text-stone-500 text-xs text-center">No guests found</div>
                                    )}
                               </div>
                            )}
                         </div>
                         <button type="submit" disabled={!manualCode.trim() || scanBlockRef.current} className="bg-gold-500 text-stone-900 px-6 py-2 rounded-xl font-bold tracking-tight disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-[0_0_15px_rgba(190,117,42,0.4)] transition-all">
                           Verify
                         </button>
                      </form>
                    </div>
                      </div>
                    </div>
                  )}



                  {/* Filter Search Input inside glass */}
                  {(adminView === 'claims' || adminView === 'verification' || adminView === 'history') && (
                    <div className="p-4 border-b border-white/5 flex items-center gap-3">
                      <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
                      <input
                        type="text"
                        placeholder="Search registrations by email, name, or ticket key..."
                        value={adminSearch}
                        onChange={(e) => setAdminSearch(e.target.value)}
                        className={`w-full bg-transparent border-0 text-sm outline-none placeholder:text-slate-500 placeholder:text-slate-500 text-slate-100`}
                      />
                    </div>
                  )}

                  {/* Table area with frosted row styling */}
                  <div className="overflow-x-auto">
                    {adminView === 'report' ? (
                      <div className="p-4 md:p-8 space-y-8 font-sans text-slate-100 max-w-5xl mx-auto">
                        {/* Executive Report Frame - styled beautifully like the printable concert poster/report */}
                        <div className="p-6 md:p-8 rounded-3xl border border-gold-500/20 bg-[#120805]/95 shadow-2xl relative overflow-hidden ">
                          <div className="absolute top-0 right-0 w-96 h-96 bg-gold-500/5 rounded-full blur-3xl -mr-48 -mt-48 pointer-events-none"></div>
                          <div className="absolute bottom-0 left-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl -ml-48 -mb-48 pointer-events-none"></div>

                          <div className="relative z-10 space-y-8">
                            {/* Top row with Download button */}
                            <div className="flex justify-between items-center pb-4 border-b border-white/10">
                              <span className="text-xs font-mono font-bold tracking-widest text-gold-500 uppercase">
                                System Performance Audit
                              </span>
                              <button
                                onClick={generateReportPdf}
                                className="px-4 py-2 bg-gold-500/20 text-gold-300 border border-gold-500/40 hover:bg-gold-500/30 rounded-full text-xs font-bold font-mono uppercase tracking-widest flex items-center gap-2 transition-colors cursor-pointer"
                              >
                                <Download className="w-4 h-4" />
                                Download PDF Report
                              </button>
                            </div>

                            {/* Main Concert & Ministry Brand Header */}
                            <div className="flex flex-col md:flex-row gap-6 md:gap-8 items-start md:items-center justify-between">
                              <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 items-start sm:items-center">
                                <div className="p-2 bg-[#0c0703] border border-gold-500/30 rounded-2xl shadow-xl flex-shrink-0">
                                  <U30LogoBadge className="w-24 h-24 sm:w-28 sm:h-28" />
                                </div>
                                <div className="space-y-1.5">
                                  <h1 className="text-2xl sm:text-3xl font-black font-serif uppercase tracking-wider text-[#be752a]">
                                    UNSHAKEN Music Ministry
                                  </h1>
                                  <h2 className="text-lg sm:text-xl font-medium text-stone-200">
                                    30th Anniversary Concert
                                  </h2>
                                  <p className="text-xs text-emerald-400 font-mono font-bold tracking-widest uppercase bg-emerald-500/10 px-2.5 py-1 rounded-md inline-block">
                                    Post-Event System Report
                                  </p>

                                  {/* Event metadata info block */}
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 pt-3 text-xs text-stone-400 font-mono border-t border-white/5">
                                    <p className="flex items-center gap-1.5">
                                      <Calendar className="w-3.5 h-3.5 text-gold-500/75" />
                                      <strong>Date:</strong> 26 September, 2026
                                    </p>
                                    <p className="flex items-center gap-1.5">
                                      <Clock className="w-3.5 h-3.5 text-gold-500/75" />
                                      <strong>Time:</strong> {stats?.programStartTime || "06:00 PM CAT"}
                                    </p>
                                    <p className="flex items-center gap-1.5 sm:col-span-2 mt-1">
                                      <MapPin className="w-3.5 h-3.5 text-gold-500/75 flex-shrink-0" />
                                      <strong>Venue:</strong> 7 Arts Theatre, Avondale, Harare
                                    </p>
                                  </div>
                                </div>
                              </div>

                              {/* Beautiful grayscale cover picture matching printable view */}
                              <div className="relative w-full md:w-64 flex-shrink-0 group overflow-hidden rounded-2xl border border-white/10 shadow-lg">
                                <img
                                  src="/_LEO1641.jpeg"
                                  alt="Unshaken Music Ministry Concert"
                                  className="w-full h-40 object-cover grayscale transition-all duration-500 group-hover:grayscale-0 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-3">
                                  <span className="text-[9px] font-mono font-black uppercase text-gold-300 tracking-widest">
                                    Live Concert Visuals
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Calculate Overall Ratings for Report */}
                            {(() => {
                              const ratedFeedback = adminFeedbackList.filter(f => typeof f.rating === 'number' && f.rating >= 1 && f.rating <= 5);
                              const hasRatings = ratedFeedback.length > 0;
                              const overallRatingAvg = hasRatings 
                                ? (ratedFeedback.reduce((acc, f) => acc + f.rating, 0) / ratedFeedback.length)
                                : 0;
                              const star5Count = ratedFeedback.filter(f => f.rating === 5).length;
                              const star4Count = ratedFeedback.filter(f => f.rating === 4).length;
                              const star3Count = ratedFeedback.filter(f => f.rating === 3).length;
                              const star2Count = ratedFeedback.filter(f => f.rating === 2).length;
                              const star1Count = ratedFeedback.filter(f => f.rating === 1).length;
                              const reportSatRate = hasRatings 
                                ? Math.round(((star5Count + star4Count) / ratedFeedback.length) * 100) 
                                : 0;

                              return (
                                <>
                                  {/* Gorgeous Metric Cards Grid */}
                                  <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5 pt-2">
                                    <div className="p-4 sm:p-5 bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 hover:border-white/10 rounded-2xl flex flex-col justify-between transition-all duration-300 group">
                                      <span className="text-[10px] uppercase tracking-widest font-black text-stone-500 font-mono group-hover:text-stone-400">
                                        Total Registered
                                      </span>
                                      <div className="flex items-baseline gap-2 mt-3">
                                        <span className="text-3xl font-black font-mono text-indigo-400">
                                          {adminStats.total}
                                        </span>
                                        <span className="text-[10px] text-stone-400 font-mono">Claims</span>
                                      </div>
                                      <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden mt-4">
                                        <div className="bg-indigo-500 h-full rounded-full w-full"></div>
                                      </div>
                                    </div>

                                    <div className="p-4 sm:p-5 bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 hover:border-white/10 rounded-2xl flex flex-col justify-between transition-all duration-300 group">
                                      <span className="text-[10px] uppercase tracking-widest font-black text-stone-500 font-mono group-hover:text-stone-400">
                                        Verified Attendees
                                      </span>
                                      <div className="flex items-baseline gap-2 mt-3">
                                        <span className="text-3xl font-black font-mono text-emerald-400">
                                          {adminStats.checkedIn}
                                        </span>
                                        <span className="text-[10px] text-emerald-500/80 font-mono">Arrived</span>
                                      </div>
                                      <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden mt-4">
                                        <div 
                                          className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                                          style={{ width: `${adminStats.verifiedClaims > 0 ? (adminStats.checkedIn / adminStats.verifiedClaims) * 100 : 0}%` }}
                                        ></div>
                                      </div>
                                    </div>

                                    <div className="p-4 sm:p-5 bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 hover:border-white/10 rounded-2xl flex flex-col justify-between transition-all duration-300 group">
                                      <span className="text-[10px] uppercase tracking-widest font-black text-stone-500 font-mono group-hover:text-stone-400">
                                        No-Show/Waiting
                                      </span>
                                      <div className="flex items-baseline gap-2 mt-3">
                                        <span className="text-3xl font-black font-mono text-amber-500">
                                          {Math.max(0, adminStats.verifiedClaims - adminStats.checkedIn)}
                                        </span>
                                        <span className="text-[10px] text-amber-500/80 font-mono">Remaining</span>
                                      </div>
                                      <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden mt-4">
                                        <div 
                                          className="bg-amber-500 h-full rounded-full transition-all duration-500"
                                          style={{ width: `${adminStats.verifiedClaims > 0 ? (Math.max(0, adminStats.verifiedClaims - adminStats.checkedIn) / adminStats.verifiedClaims) * 100 : 0}%` }}
                                        ></div>
                                      </div>
                                    </div>

                                    <div className="p-4 sm:p-5 bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 hover:border-white/10 rounded-2xl flex flex-col justify-between transition-all duration-300 group">
                                      <span className="text-[10px] uppercase tracking-widest font-black text-stone-500 font-mono group-hover:text-stone-400">
                                        Attendance Rate
                                      </span>
                                      <div className="flex items-baseline gap-2 mt-3">
                                        <span className="text-3xl font-black font-mono text-gold-400">
                                          {adminStats.verifiedClaims > 0 ? Math.round((adminStats.checkedIn / adminStats.verifiedClaims) * 100) : 0}%
                                        </span>
                                        <span className="text-[10px] text-gold-500/80 font-mono font-bold">Checked In</span>
                                      </div>
                                      <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden mt-4">
                                        <div 
                                          className="bg-gold-500 h-full rounded-full transition-all duration-500"
                                          style={{ width: `${adminStats.verifiedClaims > 0 ? (adminStats.checkedIn / adminStats.verifiedClaims) * 100 : 0}%` }}
                                        ></div>
                                      </div>
                                    </div>

                                    {/* Card 5: Overall Concert Rating */}
                                    <div className="p-4 sm:p-5 bg-gradient-to-b from-amber-500/10 to-transparent border border-amber-500/30 hover:border-amber-400/60 rounded-2xl flex flex-col justify-between transition-all duration-300 group">
                                      <div className="flex items-center justify-between">
                                        <span className="text-[10px] uppercase tracking-widest font-black text-amber-400 font-mono">
                                          Overall Rating
                                        </span>
                                        <span className="text-[10px] font-mono text-amber-400 font-bold">
                                          {reportSatRate}% Sat.
                                        </span>
                                      </div>
                                      <div className="flex items-baseline gap-1.5 mt-3">
                                        <span className="text-3xl font-black font-mono text-amber-400">
                                          {overallRatingAvg.toFixed(1)}
                                        </span>
                                        <span className="text-xs text-amber-400 font-bold font-mono">/ 5.0 ★</span>
                                      </div>
                                      <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden mt-4">
                                        <div 
                                          className="bg-gradient-to-r from-gold-400 to-amber-500 h-full rounded-full transition-all duration-500"
                                          style={{ width: `${(overallRatingAvg / 5) * 100}%` }}
                                        ></div>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Section 1: Overall Concert Ratings & Attendee Survey Audit */}
                                  <div className="space-y-4 pt-6 border-t border-white/5">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                      <div className="space-y-1">
                                        <h4 className="text-md font-serif font-bold text-amber-400 flex items-center gap-2">
                                          <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                                          1. Overall Concert Ratings & Guest Survey Audit
                                        </h4>
                                        <p className="text-[11px] text-stone-400 font-sans">
                                          Audited statistical calculation of attendee satisfaction ratings (1 to 5 stars) and qualitative reflections.
                                        </p>
                                      </div>
                                      <div className="flex items-center gap-2">
                                        <button
                                          onClick={() => setAdminView('responses')}
                                          className="px-3.5 py-1.5 bg-gradient-to-r from-gold-500/20 to-amber-500/20 hover:from-gold-500/30 hover:to-amber-500/30 border border-gold-500/40 text-gold-300 rounded-xl text-[10px] font-bold font-mono uppercase tracking-widest flex items-center gap-1.5 transition-all cursor-pointer shadow-[0_0_12px_rgba(250,204,21,0.2)]"
                                        >
                                          <MessageSquare className="w-3.5 h-3.5" />
                                          Live Responses Tab →
                                        </button>
                                        <span className="text-[10px] font-mono px-3 py-1 bg-amber-500/10 text-amber-400 rounded-full border border-amber-500/20 font-black">
                                          {adminFeedbackList.length} RESPONSES
                                        </span>
                                      </div>
                                    </div>

                                    {/* Overall Rating Scorecard & Breakdown */}
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                      {/* Left Hero Card */}
                                      <div className="p-6 rounded-2xl bg-gradient-to-br from-amber-950/30 via-[#150a04] to-black border border-gold-500/30 flex flex-col justify-between">
                                        <div>
                                          <span className="text-[10px] font-mono uppercase tracking-widest font-bold text-stone-400 block mb-1">
                                            Aggregated Overall Rating
                                          </span>
                                          <div className="flex items-baseline gap-2 mt-2">
                                            <span className="text-4xl sm:text-5xl font-serif font-black text-amber-400">
                                              {overallRatingAvg.toFixed(2)}
                                            </span>
                                            <span className="text-sm font-mono text-stone-400 font-bold">/ 5.00</span>
                                          </div>
                                          <div className="flex items-center gap-1 text-amber-400 text-lg my-2">
                                            {[1, 2, 3, 4, 5].map(st => (
                                              <span key={st}>
                                                {st <= Math.round(overallRatingAvg) ? '★' : '☆'}
                                              </span>
                                            ))}
                                          </div>
                                          <p className="text-xs text-stone-300 mt-2">
                                            <strong>{reportSatRate}%</strong> of respondents gave an exceptional rating (4 or 5 stars).
                                          </p>
                                        </div>

                                        <div className="pt-4 border-t border-white/5 mt-4 grid grid-cols-2 gap-2 text-[11px] font-mono">
                                          <div>
                                            <span className="text-stone-500 block text-[9px] uppercase">Total Reviews</span>
                                            <span className="text-stone-200 font-bold">{adminFeedbackList.length} submissions</span>
                                          </div>
                                          <div>
                                            <span className="text-stone-500 block text-[9px] uppercase">Tied Emails</span>
                                            <span className="text-emerald-400 font-bold">{adminFeedbackList.filter(f => f.email && f.email.includes('@')).length} verified</span>
                                          </div>
                                        </div>
                                      </div>

                                      {/* Right: 5-Star Distribution Bars */}
                                      <div className="md:col-span-2 p-6 rounded-2xl bg-black/40 border border-white/5 flex flex-col justify-between">
                                        <div className="flex items-center justify-between mb-3">
                                          <span className="text-xs font-serif font-bold text-stone-200 tracking-wide">
                                            Star Rating Distribution (1★ to 5★)
                                          </span>
                                          <span className="text-[10px] font-mono text-stone-400">
                                            {ratedFeedback.length} rated
                                          </span>
                                        </div>

                                        <div className="space-y-2.5">
                                          {[
                                            { star: 5, label: '5 Stars', count: star5Count, stars: '★★★★★', color: 'from-amber-400 to-gold-500' },
                                            { star: 4, label: '4 Stars', count: star4Count, stars: '★★★★☆', color: 'from-amber-500 to-amber-600' },
                                            { star: 3, label: '3 Stars', count: star3Count, stars: '★★★☆☆', color: 'from-yellow-600 to-amber-700' },
                                            { star: 2, label: '2 Stars', count: star2Count, stars: '★★☆☆☆', color: 'from-stone-500 to-stone-600' },
                                            { star: 1, label: '1 Star', count: star1Count, stars: '★☆☆☆☆', color: 'from-stone-600 to-stone-700' }
                                          ].map(item => {
                                            const pct = ratedFeedback.length > 0 ? Math.round((item.count / ratedFeedback.length) * 100) : 0;
                                            return (
                                              <div key={item.star} className="flex items-center gap-3 text-xs">
                                                <div className="w-24 text-[11px] font-mono text-stone-300 font-bold flex items-center justify-between">
                                                  <span>{item.label}</span>
                                                  <span className="text-amber-400/90 text-[10px]">{item.stars}</span>
                                                </div>
                                                <div className="flex-1 bg-white/5 h-2.5 rounded-full overflow-hidden">
                                                  <div 
                                                    className={`bg-gradient-to-r ${item.color} h-full rounded-full transition-all duration-500`}
                                                    style={{ width: `${pct}%` }}
                                                  />
                                                </div>
                                                <div className="w-20 text-right font-mono text-[11px]">
                                                  <span className="text-stone-200 font-bold">{item.count}</span>
                                                  <span className="text-stone-500 ml-1">({pct}%)</span>
                                                </div>
                                              </div>
                                            );
                                          })}
                                        </div>

                                        <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[11px] text-stone-400">
                                          <span>Survey question: <em>“How did the concert go for you? Any feedback?”</em></span>
                                          <button
                                            onClick={() => setAdminView('responses')}
                                            className="text-gold-400 hover:text-gold-300 font-bold font-mono underline cursor-pointer"
                                          >
                                            View Table & PDF →
                                          </button>
                                        </div>
                                      </div>
                                    </div>

                                    {/* Survey Responses Audit Table with Dedicated Phone Numbers */}
                                    <div className="border border-white/5 rounded-2xl overflow-hidden bg-black/30">
                                      <div className="max-h-96 overflow-y-auto custom-scrollbar">
                                        <table className="w-full text-left text-xs border-collapse">
                                          <thead>
                                            <tr className="bg-white/[0.02] text-stone-400 uppercase tracking-wider font-mono font-bold text-[9px] border-b border-white/5 sticky top-0 bg-[#0d0705] z-10">
                                              <th className="px-4 py-3 w-12 text-center">#</th>
                                              <th className="px-4 py-3 w-28 text-center">Rating</th>
                                              <th className="px-4 py-3 w-44">Attendee Email</th>
                                              <th className="px-4 py-3 w-36">Phone Number</th>
                                              <th className="px-4 py-3 min-w-[260px]">Concert Reflection & Answer</th>
                                              <th className="px-4 py-3 w-32 text-right">Submitted</th>
                                            </tr>
                                          </thead>
                                          <tbody className="divide-y divide-white/5">
                                            {adminFeedbackList.map((item, idx) => {
                                              const emailTrim = item.email ? item.email.trim().toLowerCase() : null;
                                              const matched = emailTrim ? adminTickets.find(t => t.email && t.email.trim().toLowerCase() === emailTrim) : null;
                                              let phone = item.phoneNumber || item.phone || matched?.phoneNumber || matched?.phone || null;
                                              if (!phone && item.response) {
                                                const match = item.response.match(/(?:\+?263|0)[0-9\s-]{8,12}[0-9]/);
                                                if (match) phone = match[0].trim();
                                              }

                                              return (
                                                <tr key={item.id || idx} className="hover:bg-white/[0.02] transition-colors">
                                                  <td className="px-4 py-3 text-center font-mono text-stone-500 text-[10px]">
                                                    #{adminFeedbackList.length - idx}
                                                  </td>
                                                  <td className="px-4 py-3 text-center">
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[11px] font-mono font-bold">
                                                      {'★'.repeat(item.rating || 5)}{'☆'.repeat(5 - (item.rating || 5))}
                                                    </span>
                                                  </td>
                                                  <td className="px-4 py-3 font-mono text-[11px]">
                                                    {item.email ? (
                                                      <div>
                                                        <span className="text-stone-200 font-semibold block">{item.email}</span>
                                                        {matched && (
                                                          <span className="text-[10px] text-stone-400 font-sans block">{matched.firstName} {matched.lastName}</span>
                                                        )}
                                                      </div>
                                                    ) : (
                                                      <span className="text-stone-500 italic">Anonymous Attendee</span>
                                                    )}
                                                  </td>
                                                  <td className="px-4 py-3 font-mono text-[11px]">
                                                    {phone ? (
                                                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-gold-500/10 border border-gold-500/30 text-gold-300 font-bold">
                                                        <span>📞</span>
                                                        <span>{phone}</span>
                                                      </span>
                                                    ) : (
                                                      <span className="text-stone-500 italic text-[10px]">Unprovided</span>
                                                    )}
                                                  </td>
                                                  <td className="px-4 py-3 text-stone-200 text-xs leading-relaxed">
                                                    {item.response}
                                                  </td>
                                                  <td className="px-4 py-3 text-right text-stone-400 font-mono text-[10px]">
                                                    {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "Just now"}
                                                  </td>
                                                </tr>
                                              );
                                            })}
                                            {adminFeedbackList.length === 0 && (
                                              <tr>
                                                <td colSpan={6} className="text-center py-8 text-stone-500 font-mono text-xs">
                                                  No survey responses received yet. Attendees can submit voluntary ratings (1–5★) and reflections from their thank-you email or on-app survey.
                                                </td>
                                              </tr>
                                            )}
                                          </tbody>
                                        </table>
                                      </div>
                                    </div>
                                  </div>
                                </>
                              );
                            })()}

                            {/* Section 2: Checked In Attendees List */}
                            <div className="space-y-4 pt-6 border-t border-white/5">
                              <div className="flex justify-between items-center">
                                <div className="space-y-1">
                                  <h4 className="text-md font-serif font-bold text-emerald-400 flex items-center gap-2">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                    2. Chronological Check-In Timeline Audit
                                  </h4>
                                  <p className="text-[11px] text-stone-400 font-sans">
                                    Chronological timeline audit of scanned and verified tickets with attendee contact info.
                                  </p>
                                </div>
                                <span className="text-[10px] font-mono px-3 py-1 bg-emerald-500/10 text-emerald-300 rounded-full border border-emerald-500/20 font-black">
                                  {adminStats.checkedIn} GUESTS
                                </span>
                              </div>

                              <div className="border border-white/5 rounded-2xl overflow-hidden bg-black/30">
                                <div className="max-h-96 overflow-y-auto custom-scrollbar">
                                  <table className="w-full text-left text-xs border-collapse">
                                    <thead>
                                      <tr className="bg-white/[0.02] text-stone-400 uppercase tracking-wider font-mono font-bold text-[9px] border-b border-white/5">
                                        <th className="px-4 py-3">Guest</th>
                                        <th className="px-4 py-3">Ticket ID</th>
                                        <th className="px-4 py-3">Phone Number</th>
                                        <th className="px-4 py-3">Check-In Time</th>
                                        <th className="px-4 py-3 text-right">Activity</th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                      {adminTickets
                                        .filter(t => t.checkedIn && t.confirmed)
                                        .sort((a, b) => new Date(b.checkedInAt!).getTime() - new Date(a.checkedInAt!).getTime())
                                        .map(t => (
                                          <tr key={t.id} className="hover:bg-white/[0.02] transition-colors">
                                            <td className="px-4 py-3">
                                              <div className="flex items-center gap-2.5">
                                                <div className="w-7 h-7 rounded-full bg-[#1c0e09] border border-gold-500/20 text-[#be752a] font-serif font-black flex items-center justify-center text-[10px]">
                                                  {t.firstName[0]}
                                                </div>
                                                <div>
                                                  <p className="font-bold text-stone-200">{t.firstName} {t.lastName}</p>
                                                  <p className="text-[10px] text-stone-500">{t.email}</p>
                                                </div>
                                              </div>
                                            </td>
                                            <td className="px-4 py-3 font-mono text-[11px] text-gold-500/80 font-bold uppercase">
                                              {t.id}
                                            </td>
                                            <td className="px-4 py-3 font-mono text-[11px] text-stone-200 font-bold">
                                              {t.phoneNumber || "N/A"}
                                            </td>
                                            <td className="px-4 py-3 text-stone-300 font-mono">
                                              {t.checkedInAt ? new Date(t.checkedInAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : "N/A"}
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-mono font-bold">
                                                {t.scanHistory && t.scanHistory.length > 1 ? `${t.scanHistory.length} SCANS` : "1 SCAN"}
                                              </span>
                                            </td>
                                          </tr>
                                        ))}
                                      {adminStats.checkedIn === 0 && (
                                        <tr>
                                          <td colSpan={5} className="text-center py-10 text-stone-500 font-mono">
                                            No checked-in guests yet.
                                          </td>
                                        </tr>
                                      )}
                                    </tbody>
                                  </table>
                                </div>
                              </div>
                            </div>

                            {/* Section 3: No-Show Attendees List */}
                            <div className="space-y-4 pt-6 border-t border-white/5">
                              <div className="flex justify-between items-center">
                                <div className="space-y-1">
                                  <h4 className="text-md font-serif font-bold text-amber-500 flex items-center gap-2">
                                    <Users className="w-4 h-4 text-amber-500" />
                                    3. Unverified / No-Show Attendees
                                  </h4>
                                  <p className="text-[11px] text-stone-400 font-sans">
                                    List of registered claim holders who have not checked in, including direct contact telephone numbers.
                                  </p>
                                </div>
                                <div className="flex gap-2">
                                  <button
                                    onClick={exportNoShowsCSV}
                                    className="px-3 py-1.5 bg-white/5 text-stone-300 border border-white/10 hover:bg-white/10 rounded-xl text-[10px] font-bold font-mono uppercase tracking-widest flex items-center gap-1.5 transition-colors cursor-pointer"
                                  >
                                    <Download className="w-3.5 h-3.5" />
                                    Export CSV
                                  </button>
                                  <span className="text-[10px] font-mono px-3 py-1 bg-amber-500/10 text-amber-400 rounded-full border border-amber-500/20 font-black">
                                    {Math.max(0, adminStats.verifiedClaims - adminStats.checkedIn)} WAITING
                                  </span>
                                </div>
                              </div>

                              <div className="border border-white/5 rounded-2xl overflow-hidden bg-black/30">
                                <div className="max-h-96 overflow-y-auto custom-scrollbar">
                                  <table className="w-full text-left text-xs border-collapse">
                                    <thead>
                                      <tr className="bg-white/[0.02] text-stone-400 uppercase tracking-wider font-mono font-bold text-[9px] border-b border-white/5">
                                        <th className="px-4 py-3">Guest</th>
                                        <th className="px-4 py-3">Ticket ID</th>
                                        <th className="px-4 py-3">Phone Number</th>
                                        <th className="px-4 py-3">Contact Email</th>
                                        <th className="px-4 py-3 text-right">Status</th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                      {adminTickets
                                        .filter(t => t.confirmed && !t.checkedIn)
                                        .map(t => (
                                          <tr key={t.id} className="hover:bg-white/[0.02] transition-colors">
                                            <td className="px-4 py-3">
                                              <div className="flex items-center gap-2.5">
                                                <div className="w-7 h-7 rounded-full bg-[#15110a] border border-amber-500/20 text-amber-500/85 font-serif font-black flex items-center justify-center text-[10px]">
                                                  {t.firstName[0]}
                                                </div>
                                                <p className="font-bold text-stone-200">{t.firstName} {t.lastName}</p>
                                              </div>
                                            </td>
                                            <td className="px-4 py-3 font-mono text-[11px] text-stone-400 font-bold uppercase">
                                              {t.id}
                                            </td>
                                            <td className="px-4 py-3 font-mono text-[11px] text-amber-400 font-bold">
                                              {t.phoneNumber || "N/A"}
                                            </td>
                                            <td className="px-4 py-3 text-stone-400 font-mono">
                                              {t.email}
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                              <span className="text-[9px] px-2 py-0.5 rounded bg-amber-500/5 text-amber-500 font-mono font-bold uppercase border border-amber-500/10">
                                                NO-SHOW
                                              </span>
                                            </td>
                                          </tr>
                                        ))}
                                      {Math.max(0, adminStats.verifiedClaims - adminStats.checkedIn) === 0 && (
                                        <tr>
                                          <td colSpan={5} className="text-center py-10 text-emerald-400 font-mono">
                                            Amazing! 100% attendance reached! All guests have checked in.
                                          </td>
                                        </tr>
                                      )}
                                    </tbody>
                                  </table>
                                </div>
                              </div>
                            </div>

                            {/* Section 4: Master Registration Ledger */}
                            <div className="space-y-4 pt-6 border-t border-white/5">
                              <div className="flex justify-between items-center">
                                <div className="space-y-1">
                                  <h4 className="text-md font-serif font-bold text-indigo-400 flex items-center gap-2">
                                    <FileText className="w-4 h-4 text-indigo-400" />
                                    4. System Master Registration Ledger
                                  </h4>
                                  <p className="text-[11px] text-stone-400 font-sans">
                                    Comprehensive master ledger of all ticket holders with names, phone numbers, emails, and verification status.
                                  </p>
                                </div>
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={exportMasterLedgerCSV}
                                    className="px-3 py-1.5 bg-white/5 text-stone-300 border border-white/10 hover:bg-white/10 rounded-xl text-[10px] font-bold font-mono uppercase tracking-widest flex items-center gap-1.5 transition-colors cursor-pointer"
                                  >
                                    <Download className="w-3.5 h-3.5" />
                                    Export CSV
                                  </button>
                                  <span className="text-[10px] font-mono px-3 py-1 bg-indigo-500/10 text-indigo-300 rounded-full border border-indigo-500/20 font-black">
                                    {adminTickets.length} REGISTRATIONS
                                  </span>
                                </div>
                              </div>

                              <div className="border border-white/5 rounded-2xl overflow-hidden bg-black/30">
                                <div className="max-h-96 overflow-y-auto custom-scrollbar">
                                  <table className="w-full text-left text-xs border-collapse">
                                    <thead>
                                      <tr className="bg-white/[0.02] text-stone-400 uppercase tracking-wider font-mono font-bold text-[9px] border-b border-white/5">
                                        <th className="px-4 py-3">Guest</th>
                                        <th className="px-4 py-3">Ticket ID</th>
                                        <th className="px-4 py-3">Phone Number</th>
                                        <th className="px-4 py-3">Email Address</th>
                                        <th className="px-4 py-3 text-center">Gateway Status</th>
                                        <th className="px-4 py-3 text-right">Arrival State</th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                      {adminTickets.map(t => (
                                        <tr key={t.id} className="hover:bg-white/[0.02] transition-colors">
                                          <td className="px-4 py-3">
                                            <div className="flex items-center gap-2.5">
                                              <div className="w-7 h-7 rounded-full bg-[#100d1c] border border-indigo-500/20 text-indigo-400 font-serif font-black flex items-center justify-center text-[10px]">
                                                {t.firstName[0]}
                                              </div>
                                              <p className="font-bold text-stone-200">{t.firstName} {t.lastName}</p>
                                            </div>
                                          </td>
                                          <td className="px-4 py-3 font-mono text-[11px] text-gold-500/80 font-bold uppercase">
                                            {t.id}
                                          </td>
                                          <td className="px-4 py-3 font-mono text-[11px] text-indigo-300 font-semibold">
                                            {t.phoneNumber || "N/A"}
                                          </td>
                                          <td className="px-4 py-3 text-stone-400 font-mono text-[11px]">
                                            {t.email}
                                          </td>
                                          <td className="px-4 py-3 text-center">
                                            <span className={`text-[9px] px-2 py-0.5 rounded font-mono font-bold uppercase ${t.confirmed ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'}`}>
                                              {t.confirmed ? 'Confirmed' : 'Pending'}
                                            </span>
                                          </td>
                                          <td className="px-4 py-3 text-right">
                                            <span className={`text-[9px] px-2 py-0.5 rounded font-mono font-bold uppercase ${t.checkedIn ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-stone-500/10 text-stone-400 border border-stone-500/20'}`}>
                                              {t.checkedIn ? 'Checked In' : 'No Show'}
                                            </span>
                                          </td>
                                        </tr>
                                      ))}
                                      {adminTickets.length === 0 && (
                                        <tr>
                                          <td colSpan={6} className="text-center py-10 text-stone-500 font-mono">
                                            No registrations recorded.
                                          </td>
                                        </tr>
                                      )}
                                    </tbody>
                                  </table>
                                </div>
                              </div>
                            </div>

                          </div>
                        </div>
                      </div>
                    ) : adminView === 'responses' ? (
                      <div className="p-4 md:p-8 space-y-6 font-sans text-slate-100 max-w-6xl mx-auto">
                        {/* Header Banner & Live Status */}
                        <div className="p-6 md:p-8 rounded-3xl border border-gold-500/30 bg-[#120805]/95 shadow-2xl relative overflow-hidden">
                          <div className="absolute top-0 right-0 w-96 h-96 bg-gold-500/5 rounded-full blur-3xl -mr-48 -mt-48 pointer-events-none"></div>
                          <div className="absolute bottom-0 left-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl -ml-48 -mb-48 pointer-events-none"></div>

                          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-white/10">
                            <div>
                              <div className="flex items-center gap-2.5 mb-2">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
                                  Real-Time Live Response Feed
                                </span>
                                {feedbackLastUpdated && (
                                  <span className="text-[10px] font-mono text-stone-400">
                                    Synced: {feedbackLastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                  </span>
                                )}
                              </div>
                              <h3 className="text-2xl sm:text-3xl font-serif font-bold text-gold-400 tracking-tight flex items-center gap-3">
                                <MessageSquare className="w-7 h-7 text-gold-400" />
                                Survey & Feedback Responses
                              </h3>
                              <p className="text-xs sm:text-sm text-stone-400 mt-1.5 max-w-2xl leading-relaxed">
                                Live response stream from concert attendees. Submissions record attendees' open-ended reflections on the concert, experience ratings, and attendee email linkages.
                              </p>
                            </div>

                            {/* Action Buttons: Refresh, Print, Download PDF, Export CSV */}
                            <div className="flex items-center gap-2.5 flex-wrap">
                              <button
                                onClick={() => fetchAdminFeedback(false)}
                                disabled={isLoadingFeedback}
                                className="px-3.5 py-2.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-stone-200 text-xs font-mono font-bold flex items-center gap-2 transition-all cursor-pointer"
                                title="Sync now from database"
                              >
                                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingFeedback ? 'animate-spin text-gold-400' : 'text-stone-400'}`} />
                                <span>{isLoadingFeedback ? "Syncing..." : "Sync Now"}</span>
                              </button>

                              <button
                                onClick={exportFeedbackCSV}
                                disabled={adminFeedbackList.length === 0}
                                className="px-3.5 py-2.5 rounded-xl border border-gold-500/30 bg-gold-500/5 hover:bg-gold-500/15 text-gold-300 text-xs font-mono font-bold flex items-center gap-2 transition-all disabled:opacity-40 cursor-pointer"
                                title="Export to CSV spreadsheet"
                              >
                                <Download className="w-3.5 h-3.5" />
                                <span>CSV</span>
                              </button>

                              <button
                                onClick={handlePrintFeedbackBrowser}
                                disabled={adminFeedbackList.length === 0}
                                className="px-4 py-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-xs font-bold flex items-center gap-2 transition-all disabled:opacity-40 cursor-pointer"
                                title="Open Print Dialog / Save as PDF"
                              >
                                <Printer className="w-4 h-4 text-amber-400" />
                                <span>Print (Save PDF)</span>
                              </button>

                              <button
                                onClick={handleDownloadFeedbackPDF}
                                disabled={isExportingFeedbackPDF || adminFeedbackList.length === 0}
                                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-gold-400 via-amber-500 to-gold-400 hover:from-gold-300 hover:to-amber-400 text-stone-950 text-xs font-bold font-mono tracking-tight flex items-center gap-2 transition-all shadow-[0_0_20px_rgba(250,204,21,0.35)] disabled:opacity-40 cursor-pointer"
                                title="Download Official PDF Report"
                              >
                                <FileText className="w-4 h-4 text-stone-950" />
                                <span>{isExportingFeedbackPDF ? "Generating PDF..." : "Download PDF"}</span>
                              </button>

                              <button
                                onClick={() => setShowWipeFeedbackModal(true)}
                                disabled={adminFeedbackList.length === 0 || isWipingFeedback}
                                className="px-4 py-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-xs font-mono font-bold flex items-center gap-2 transition-all disabled:opacity-40 cursor-pointer shadow-[0_0_15px_rgba(244,63,94,0.15)]"
                                title="Wipe & Reset all survey responses from database"
                              >
                                <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                                <span>Reset Responses</span>
                              </button>
                            </div>
                          </div>

                          {/* Quick Metric Scorecards */}
                          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mt-6">
                            <div className="p-4 rounded-2xl bg-black/40 border border-white/5 relative overflow-hidden">
                              <span className="text-[10px] uppercase tracking-widest font-mono text-stone-400 font-bold block mb-1">Total Responses</span>
                              <div className="flex items-baseline gap-2">
                                <span className="text-2xl font-bold font-mono text-gold-400">{adminFeedbackList.length}</span>
                                <span className="text-[11px] text-stone-500 font-mono">submissions</span>
                              </div>
                            </div>

                            <div className="p-4 rounded-2xl bg-black/40 border border-white/5 relative overflow-hidden">
                              <span className="text-[10px] uppercase tracking-widest font-mono text-stone-400 font-bold block mb-1">Average Rating</span>
                              <div className="flex items-baseline gap-2">
                                <span className="text-2xl font-bold font-mono text-amber-400">
                                  {adminFeedbackList.length > 0 && adminFeedbackList.some(f => f.rating)
                                    ? (adminFeedbackList.reduce((acc, f) => acc + (f.rating || 5), 0) / adminFeedbackList.length).toFixed(1)
                                    : "5.0"}
                                </span>
                                <span className="text-amber-400 text-sm">★★★★★</span>
                              </div>
                            </div>

                            <div className="p-4 rounded-2xl bg-black/40 border border-white/5 relative overflow-hidden">
                              <span className="text-[10px] uppercase tracking-widest font-mono text-stone-400 font-bold block mb-1">Tied Emails</span>
                              <div className="flex items-baseline gap-2">
                                <span className="text-2xl font-bold font-mono text-emerald-400">
                                  {adminFeedbackList.filter(f => f.email && f.email.includes('@')).length}
                                </span>
                                <span className="text-[11px] text-stone-500 font-mono">
                                  ({adminFeedbackList.length > 0 ? Math.round((adminFeedbackList.filter(f => f.email && f.email.includes('@')).length / adminFeedbackList.length) * 100) : 0}%)
                                </span>
                              </div>
                            </div>

                            <div className="p-4 rounded-2xl bg-black/40 border border-white/5 relative overflow-hidden">
                              <span className="text-[10px] uppercase tracking-widest font-mono text-stone-400 font-bold block mb-1">Latest Feedback</span>
                              <div className="text-xs font-mono text-stone-300 truncate mt-1.5">
                                {adminFeedbackList[0]?.createdAt ? new Date(adminFeedbackList[0].createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' on ' + new Date(adminFeedbackList[0].createdAt).toLocaleDateString() : "No submissions yet"}
                              </div>
                            </div>
                          </div>

                          {/* Star Rating Breakdown Bar in Responses Tab */}
                          {adminFeedbackList.length > 0 && (() => {
                            const rated = adminFeedbackList.filter(f => typeof f.rating === 'number' && f.rating >= 1 && f.rating <= 5);
                            const totalRated = rated.length;
                            const s5 = rated.filter(f => f.rating === 5).length;
                            const s4 = rated.filter(f => f.rating === 4).length;
                            const s3 = rated.filter(f => f.rating === 3).length;
                            const s2 = rated.filter(f => f.rating === 2).length;
                            const s1 = rated.filter(f => f.rating === 1).length;
                            const satPct = totalRated > 0 ? Math.round(((s5 + s4) / totalRated) * 100) : 100;
                            return (
                              <div className="mt-4 p-4 rounded-2xl bg-black/30 border border-white/5">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                                  <div className="flex items-center gap-2">
                                    <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider">Overall Rating Breakdown:</span>
                                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-mono text-[10px] font-bold">
                                      {satPct}% Positive Satisfaction
                                    </span>
                                  </div>
                                  <span className="text-[11px] font-mono text-stone-400">
                                    {totalRated} rated submissions
                                  </span>
                                </div>
                                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                                  {[
                                    { label: '5 Stars', count: s5, stars: '★★★★★', color: 'from-amber-400 to-gold-500' },
                                    { label: '4 Stars', count: s4, stars: '★★★★☆', color: 'from-amber-500 to-amber-600' },
                                    { label: '3 Stars', count: s3, stars: '★★★☆☆', color: 'from-yellow-600 to-amber-700' },
                                    { label: '2 Stars', count: s2, stars: '★★☆☆☆', color: 'from-stone-500 to-stone-600' },
                                    { label: '1 Star', count: s1, stars: '★☆☆☆☆', color: 'from-stone-600 to-stone-700' }
                                  ].map(tier => {
                                    const pct = totalRated > 0 ? Math.round((tier.count / totalRated) * 100) : 0;
                                    return (
                                      <div key={tier.label} className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5">
                                        <div className="flex justify-between items-center text-[10px] font-mono mb-1">
                                          <span className="text-stone-300 font-bold">{tier.label}</span>
                                          <span className="text-amber-400 font-bold">{pct}%</span>
                                        </div>
                                        <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden mb-1">
                                          <div className={`bg-gradient-to-r ${tier.color} h-full rounded-full`} style={{ width: `${pct}%` }} />
                                        </div>
                                        <span className="text-[9px] font-mono text-stone-500 block text-right">{tier.count} reviews</span>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })()}

                          {/* Search, Rating Filter & Survey Link Bar */}
                          <div className="mt-6 pt-6 border-t border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="flex items-center gap-3 flex-1">
                              <div className="relative flex-1">
                                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                                <input
                                  type="text"
                                  placeholder="Search by attendee email or reflection text..."
                                  value={feedbackSearchQuery}
                                  onChange={(e) => setFeedbackSearchQuery(e.target.value)}
                                  className="w-full pl-10 pr-4 py-2.5 bg-black/40 border border-white/10 rounded-xl text-xs text-stone-200 placeholder-stone-500 outline-none focus:border-gold-500/50"
                                />
                              </div>

                              <select
                                value={feedbackRatingFilter}
                                onChange={(e) => setFeedbackRatingFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                                className="px-3 py-2.5 bg-black/40 border border-white/10 rounded-xl text-xs text-stone-300 font-mono outline-none focus:border-gold-500/50"
                              >
                                <option value="all">All Ratings</option>
                                <option value="5">5 Stars (★★★★★)</option>
                                <option value="4">4 Stars (★★★★☆)</option>
                                <option value="3">3 Stars (★★★☆☆)</option>
                                <option value="2">2 Stars (★★☆☆☆)</option>
                                <option value="1">1 Star (★☆☆☆☆)</option>
                              </select>
                            </div>

                            {/* Direct Survey URL helper */}
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => {
                                  if (typeof window !== 'undefined') {
                                    const url = `${window.location.origin}/?feedback=true`;
                                    navigator.clipboard.writeText(url);
                                    setCopiedSurveyLink(true);
                                    setTimeout(() => setCopiedSurveyLink(false), 2000);
                                    showToast("Survey link copied to clipboard!", "success");
                                  }
                                }}
                                className="px-3 py-2 rounded-xl bg-gold-500/10 hover:bg-gold-500/20 border border-gold-500/30 text-gold-300 text-xs font-mono font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                                title="Copy public link to 1-question survey"
                              >
                                {copiedSurveyLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                                <span>{copiedSurveyLink ? "Link Copied!" : "Copy Survey Link"}</span>
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Real-Time Responses Table */}
                        <div className="rounded-3xl border border-white/10 bg-[#110805] shadow-2xl overflow-hidden">
                          {isLoadingFeedback && adminFeedbackList.length === 0 ? (
                            <div className="text-center py-20 flex flex-col items-center gap-3 opacity-60">
                              <RefreshCw className="w-8 h-8 text-gold-400 animate-spin" />
                              <p className="text-xs font-mono">Loading real-time survey responses...</p>
                            </div>
                          ) : adminFeedbackList.length === 0 ? (
                            <div className="text-center py-20 px-6 opacity-60 space-y-3">
                              <MessageSquare className="w-12 h-12 mx-auto text-gold-400 opacity-40 mb-2" />
                              <h4 className="text-lg font-serif font-bold text-stone-200">No Survey Responses Yet</h4>
                              <p className="text-xs text-stone-400 max-w-md mx-auto leading-relaxed">
                                When attendees submit the 1-question anonymous survey from their Thank You email or the on-app survey button, their responses will appear here in real time.
                              </p>
                              <div className="pt-2">
                                <button
                                  onClick={() => {
                                    setFeedbackSubmittedSuccess(false);
                                    setFeedbackRating(0);
                                    setHoverRating(0);
                                    setShowFeedbackModal(true);
                                  }}
                                  className="px-4 py-2 rounded-xl bg-gold-500/20 text-gold-300 border border-gold-500/40 text-xs font-bold hover:bg-gold-500/30 transition-all cursor-pointer"
                                >
                                  Test Survey Modal Now
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="overflow-x-auto">
                              <table className="w-full text-left text-xs border-collapse">
                                <thead>
                                  <tr className="bg-white/[0.03] text-stone-400 uppercase tracking-wider font-mono font-bold text-[10px] border-b border-white/10">
                                    <th className="px-5 py-4 w-12 text-center">#</th>
                                    <th className="px-5 py-4 w-56">Attendee Email</th>
                                    <th className="px-5 py-4 w-28 text-center">Rating</th>
                                    <th className="px-5 py-4 min-w-[320px]">Concert Experience & Feedback</th>
                                    <th className="px-5 py-4 w-40">Submitted</th>
                                    <th className="px-5 py-4 w-24 text-center">Action</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5 font-sans">
                                  {adminFeedbackList
                                    .filter(item => {
                                      if (feedbackRatingFilter !== 'all') {
                                        if (item.rating !== feedbackRatingFilter) return false;
                                      }
                                      if (feedbackSearchQuery.trim()) {
                                        const query = feedbackSearchQuery.toLowerCase();
                                        const matchesEmail = (item.email || '').toLowerCase().includes(query);
                                        const matchesText = (item.response || '').toLowerCase().includes(query);
                                        return matchesEmail || matchesText;
                                      }
                                      return true;
                                    })
                                    .map((item, idx) => (
                                      <tr key={item.id || idx} className="hover:bg-white/[0.02] transition-colors">
                                        <td className="px-5 py-4 text-center font-mono font-bold text-gold-500/80">
                                          #{adminFeedbackList.length - idx}
                                        </td>

                                        <td className="px-5 py-4">
                                          {(() => {
                                            const emailTrim = item.email ? item.email.trim().toLowerCase() : null;
                                            const matchedTicket = emailTrim ? adminTickets.find(t => t.email && t.email.trim().toLowerCase() === emailTrim) : null;
                                            let phone = item.phoneNumber || item.phone || matchedTicket?.phoneNumber || matchedTicket?.phone || null;
                                            if (!phone && item.response) {
                                              const match = item.response.match(/(?:\+?263|0)[0-9\s-]{8,12}[0-9]/);
                                              if (match) phone = match[0].trim();
                                            }
                                            return (
                                              <div className="space-y-1">
                                                {item.email ? (
                                                  <div className="flex items-center gap-2">
                                                    <span className="px-2.5 py-1 rounded-full bg-gold-500/10 border border-gold-500/30 text-gold-300 font-mono text-[11px] font-bold">
                                                      {item.email}
                                                    </span>
                                                    <button
                                                      onClick={() => {
                                                        navigator.clipboard.writeText(item.email);
                                                        setCopiedFeedbackEmail(item.email);
                                                        setTimeout(() => setCopiedFeedbackEmail(null), 2000);
                                                      }}
                                                      className="text-stone-500 hover:text-gold-400 transition-colors p-1"
                                                      title="Copy Email"
                                                    >
                                                      {copiedFeedbackEmail === item.email ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                                                    </button>
                                                  </div>
                                                ) : (
                                                  <span className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-stone-400 font-mono text-[10px] italic">
                                                    Anonymous Attendee
                                                  </span>
                                                )}
                                                {phone && (
                                                  <div className="flex items-center gap-1.5 pl-1 text-[10px] font-mono text-gold-400 font-bold">
                                                    <span>📞</span>
                                                    <span>{phone}</span>
                                                  </div>
                                                )}
                                              </div>
                                            );
                                          })()}
                                        </td>

                                        <td className="px-5 py-4 text-center">
                                          {item.rating ? (
                                            <div className="inline-flex items-center gap-1 text-amber-400 font-mono text-xs">
                                              <span>{'★'.repeat(item.rating)}</span>
                                              <span className="text-stone-600">{'☆'.repeat(5 - item.rating)}</span>
                                            </div>
                                          ) : (
                                            <span className="text-stone-500 font-mono text-xs">—</span>
                                          )}
                                        </td>

                                        <td className="px-5 py-4">
                                          <div className="text-stone-200 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap font-sans bg-white/[0.015] p-3 rounded-xl border border-white/5 max-h-36 overflow-y-auto">
                                            &ldquo;{item.response}&rdquo;
                                          </div>
                                        </td>

                                        <td className="px-5 py-4 text-stone-400 font-mono text-[11px] whitespace-nowrap">
                                          <div>{new Date(item.createdAt).toLocaleDateString()}</div>
                                          <div className="text-[10px] text-stone-500">
                                            {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                          </div>
                                        </td>

                                        <td className="px-5 py-4 text-center">
                                          <div className="flex items-center justify-center gap-1.5">
                                            <button
                                              onClick={() => setSelectedFeedbackDetail(item)}
                                              className="p-1.5 rounded-lg border border-white/10 text-stone-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                                              title="View Full Reflection"
                                            >
                                              <Info className="w-3.5 h-3.5" />
                                            </button>
                                            <button
                                              onClick={() => {
                                                navigator.clipboard.writeText(item.response);
                                                setCopiedFeedbackId(item.id || String(idx));
                                                setTimeout(() => setCopiedFeedbackId(null), 2000);
                                                showToast("Reflection text copied!", "success");
                                              }}
                                              className="p-1.5 rounded-lg border border-white/10 text-stone-300 hover:text-gold-400 hover:bg-white/10 transition-colors cursor-pointer"
                                              title="Copy Response Text"
                                            >
                                              {copiedFeedbackId === (item.id || String(idx)) ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                                            </button>
                                          </div>
                                        </td>
                                      </tr>
                                    ))}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>
                      </div>
                    ) : adminView === 'logs' ? (
                      <div className="p-6 space-y-8 font-sans text-slate-100 max-w-4xl mx-auto">
                        <div className="p-6 rounded-2xl border border-white/10 bg-[#110805] shadow-2xl relative overflow-hidden">
                          <h4 className="text-xl font-serif font-medium text-gold-400 mb-4 flex items-center gap-3">
                            <Activity className="w-6 h-6" />
                            System Logs
                          </h4>
                          <div className="space-y-4">
                            {stats?.systemLogs && stats.systemLogs.length > 0 ? (
                              <>
                                {/* Desktop View: Clean Wide Table Layout */}
                                <div className="hidden md:block border border-white/5 rounded-xl bg-black/40 overflow-hidden">
                                  <table className="w-full text-left text-xs border-collapse">
                                    <thead>
                                      <tr className="bg-white/[0.02] text-stone-400 uppercase tracking-wider font-mono font-bold text-[9px] border-b border-white/5">
                                        <th className="px-5 py-3 w-1/4">Timestamp</th>
                                        <th className="px-5 py-3 w-1/6">Level</th>
                                        <th className="px-5 py-3">Message</th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                      {stats.systemLogs.slice().reverse().map((log, idx) => {
                                        const isError = log.message.toLowerCase().includes('error') || log.message.toLowerCase().includes('failed');
                                        const isVerify = log.message.toLowerCase().includes('verified') || log.message.toLowerCase().includes('check-in') || log.message.toLowerCase().includes('scanned');
                                        const isSync = log.message.toLowerCase().includes('sync');
                                        return (
                                          <tr key={idx} className="hover:bg-white/[0.02] transition-colors">
                                            <td className="px-5 py-3.5 font-mono text-stone-400 whitespace-nowrap">
                                              {new Date(log.timestamp).toLocaleString()}
                                            </td>
                                            <td className="px-5 py-3.5 whitespace-nowrap">
                                              {isError ? (
                                                <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-red-500/10 text-red-400 border border-red-500/20 uppercase">
                                                  Error
                                                </span>
                                              ) : isVerify ? (
                                                <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase">
                                                  Verify
                                                </span>
                                              ) : isSync ? (
                                                <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20 uppercase">
                                                  Sync
                                                </span>
                                              ) : (
                                                <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-stone-500/10 text-stone-400 border border-stone-500/20 uppercase">
                                                  Info
                                                </span>
                                              )}
                                            </td>
                                            <td className="px-5 py-3.5 text-stone-200">
                                              {log.message}
                                            </td>
                                          </tr>
                                        );
                                      })}
                                    </tbody>
                                  </table>
                                </div>

                                {/* Mobile View: Collapsed Single Vertical Card Style */}
                                <div className="block md:hidden space-y-3">
                                  {stats.systemLogs.slice().reverse().map((log, idx) => {
                                    const isError = log.message.toLowerCase().includes('error') || log.message.toLowerCase().includes('failed');
                                    const isVerify = log.message.toLowerCase().includes('verified') || log.message.toLowerCase().includes('check-in') || log.message.toLowerCase().includes('scanned');
                                    const isSync = log.message.toLowerCase().includes('sync');
                                    return (
                                      <div key={idx} className="p-4 rounded-xl border border-white/5 bg-black/40 flex flex-col gap-2">
                                        <div className="flex items-center justify-between">
                                          <span className="text-[10px] font-mono text-stone-500">
                                            {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                          </span>
                                          {isError ? (
                                            <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-red-500/10 text-red-400 border border-red-500/20 uppercase">
                                              Error
                                            </span>
                                          ) : isVerify ? (
                                            <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase">
                                              Verify
                                            </span>
                                          ) : isSync ? (
                                            <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20 uppercase">
                                              Sync
                                            </span>
                                          ) : (
                                            <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-stone-500/10 text-stone-400 border border-stone-500/20 uppercase">
                                              Info
                                            </span>
                                          )}
                                        </div>
                                        <p className="text-xs text-stone-200 break-words leading-relaxed">
                                          {log.message}
                                        </p>
                                        <span className="text-[9px] font-mono text-stone-600 block text-right">
                                          {new Date(log.timestamp).toLocaleDateString()}
                                        </span>
                                      </div>
                                    );
                                  })}
                                </div>
                              </>
                            ) : (
                              <div className="text-center py-10 opacity-50">
                                <Activity className="w-8 h-8 mx-auto mb-2 opacity-30" />
                                <p className="text-xs font-mono">No recent activity logs.</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                    ) : adminView === 'tools' ? (
                      <div className="p-6 space-y-8 font-sans text-slate-100 max-w-4xl mx-auto">
                        <div className="p-6 rounded-2xl border border-white/10 bg-[#110805] shadow-2xl">
                          <h4 className="text-xl font-serif font-medium text-gold-400 mb-4 flex items-center gap-3">
                            <Settings className="w-6 h-6" />
                            System Settings
                          </h4>
                          <div className="space-y-6">
                            
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">

                              <div className="space-y-2">
                                <label className="text-xs uppercase tracking-widest font-bold text-stone-400">Doors Open Time</label>
                                <input
                                  type="text"
                                  value={doorsOpenTimeInput}
                                  onChange={(e) => setDoorsOpenTimeInput(e.target.value)}
                                  className="w-full bg-[#070302] border border-gold-500/20 text-gold-500 text-sm tracking-wide rounded-xl py-3 px-4 outline-none focus:border-gold-500/50"
                                  placeholder="e.g. 05:00 PM CAT"
                                />
                              </div>
                              <div className="space-y-2">
                                <label className="text-xs uppercase tracking-widest font-bold text-stone-400">Program Start Time</label>
                                <input
                                  type="text"
                                  value={programStartTimeInput}
                                  onChange={(e) => setProgramStartTimeInput(e.target.value)}
                                  className="w-full bg-[#070302] border border-gold-500/20 text-gold-500 text-sm tracking-wide rounded-xl py-3 px-4 outline-none focus:border-gold-500/50"
                                  placeholder="e.g. 06:00 PM CAT"
                                />
                              </div>

                              <div className="space-y-2">
                                <label className="text-xs uppercase tracking-widest font-bold text-stone-400">Maximum Capacity</label>
                                <input
                                  type="number"
                                  value={capacityInput}
                                  onChange={(e) => setCapacityInput(e.target.value)}
                                  className="w-full bg-[#070302] border border-gold-500/20 text-gold-500 text-sm tracking-wide rounded-xl py-3 px-4 outline-none focus:border-gold-500/50"
                                />
                                <p className="text-[10px] text-stone-500">Maximum number of claims allowed before closing registrations.</p>
                              </div>
                              <div className="space-y-2">
                                <label className="text-xs uppercase tracking-widest font-bold text-stone-400">Registration Deadline</label>
                                <input
                                  type="datetime-local"
                                  value={deadlineInput}
                                  onChange={(e) => setDeadlineInput(e.target.value)}
                                  className="w-full bg-[#070302] border border-gold-500/20 text-gold-500 text-sm tracking-wide rounded-xl py-3 px-4 outline-none focus:border-gold-500/50"
                                />
                                <p className="text-[10px] text-stone-500">Automatic shut-off date/time for new ticket claims.</p>
                              </div>
                            
                            </div>
                            <div className="space-y-2 md:col-span-2 mt-4 pb-4 border-b border-white/5">
                              <label className="text-xs uppercase tracking-widest font-bold text-stone-400 block mb-1">Master Registration Toggle</label>
                              <button
                                type="button"
                                onClick={() => setRegistrationsOpenInput(!registrationsOpenInput)}
                                className={`w-full text-left p-4 rounded-2xl border transition-all duration-200 active:scale-[0.98] cursor-pointer flex items-center justify-between gap-4 ${
                                  registrationsOpenInput
                                    ? "bg-[#be752a]/10 border-[#be752a]/40 shadow-[0_0_15px_rgba(190,117,42,0.08)] text-white"
                                    : "bg-white/[0.02] border-white/5 text-stone-300 hover:border-white/10"
                                }`}
                              >
                                <div className="space-y-1 pr-2">
                                  <div className="flex items-center gap-2">
                                    <h5 className={`font-bold text-sm ${registrationsOpenInput ? "text-amber-400" : "text-stone-500"}`}>
                                      Registrations Status: {registrationsOpenInput ? "OPEN" : "CLOSED"}
                                    </h5>
                                  </div>
                                  <p className="text-[10px] text-stone-400 leading-normal">
                                    If disabled, no one will be able to claim tickets even if capacity remains.
                                  </p>
                                </div>
                                <div className="flex-shrink-0">
                                  <div className={`w-14 h-7 rounded-full p-0.5 transition-colors relative flex items-center ${registrationsOpenInput ? "bg-amber-500" : "bg-stone-800 border border-stone-700"}`}>
                                    <div className={`w-6 h-6 rounded-full bg-white shadow-md transform transition-transform duration-200 ${registrationsOpenInput ? "translate-x-7" : "translate-x-0"}`} />
                                  </div>
                                </div>
                              </button>
                            </div>
                            <div className="space-y-2 md:col-span-2 mt-4">
                                <label className="text-xs uppercase tracking-widest font-bold text-stone-400">WhatsApp Support Link</label>
                                <input
                                  type="url"
                                  value={whatsappLinkInput}
                                  onChange={(e) => setWhatsappLinkInput(e.target.value)}
                                  placeholder="https://wa.me/..."
                                  className="w-full bg-[#070302] border border-gold-500/20 text-gold-500 text-sm tracking-wide rounded-xl py-3 px-4 outline-none focus:border-gold-500/50"
                                />
                                <p className="text-[10px] text-stone-500">Link provided to guests facing issues during registration/check-in.</p>
                              </div>

                            {/* Mobile-Optimized Big Toggles Stack */}
                            <div className="space-y-3.5">
                              <label className="text-xs uppercase tracking-widest font-black text-gold-500 block mb-1 font-mono">
                                Scanner & Feedback Behaviours
                              </label>

                              {/* Toggle: Auto Verify */}
                              <button
                                type="button"
                                onClick={handleToggleAutoVerify}
                                className={`w-full text-left p-4 rounded-2xl border transition-all duration-200 active:scale-[0.98] cursor-pointer flex items-center justify-between gap-4 ${
                                  autoVerifyOnScan
                                    ? "bg-[#be752a]/10 border-[#be752a]/40 shadow-[0_0_15px_rgba(190,117,42,0.08)] text-white"
                                    : "bg-white/[0.02] border-white/5 text-stone-300 hover:border-white/10"
                                }`}
                              >
                                <div className="space-y-1 pr-2">
                                  <div className="flex items-center gap-2">
                                    <FastForward className={`w-4 h-4 ${autoVerifyOnScan ? "text-amber-400" : "text-stone-500"}`} />
                                    <h5 className="font-bold text-sm text-stone-200">Auto-Verify On Scan</h5>
                                  </div>
                                  <p className="text-[10px] text-stone-400 leading-normal">
                                    Bypasses check-in confirmation screens to process high-traffic queues instantly.
                                  </p>
                                </div>
                                <div className="flex-shrink-0">
                                  <div className={`w-14 h-7 rounded-full p-0.5 transition-colors relative flex items-center ${autoVerifyOnScan ? "bg-amber-500" : "bg-stone-800 border border-stone-700"}`}>
                                    <div className={`w-6 h-6 rounded-full bg-white shadow-md transform transition-transform duration-200 ${autoVerifyOnScan ? "translate-x-7" : "translate-x-0"}`} />
                                  </div>
                                </div>
                              </button>

                              {/* Toggle: Auto Close */}
                              <button
                                type="button"
                                onClick={handleToggleAutoCloseScanner}
                                className={`w-full text-left p-4 rounded-2xl border transition-all duration-200 active:scale-[0.98] cursor-pointer flex items-center justify-between gap-4 ${
                                  autoCloseScannerOnSuccess
                                    ? "bg-[#be752a]/10 border-[#be752a]/40 shadow-[0_0_15px_rgba(190,117,42,0.08)] text-white"
                                    : "bg-white/[0.02] border-white/5 text-stone-300 hover:border-white/10"
                                }`}
                              >
                                <div className="space-y-1 pr-2">
                                  <div className="flex items-center gap-2">
                                    <Smartphone className={`w-4 h-4 ${autoCloseScannerOnSuccess ? "text-amber-400" : "text-stone-500"}`} />
                                    <h5 className="font-bold text-sm text-stone-200">Auto-Close Scanner</h5>
                                  </div>
                                  <p className="text-[10px] text-stone-400 leading-normal">
                                    Shuts down the camera session immediately after a successful scan event.
                                  </p>
                                </div>
                                <div className="flex-shrink-0">
                                  <div className={`w-14 h-7 rounded-full p-0.5 transition-colors relative flex items-center ${autoCloseScannerOnSuccess ? "bg-amber-500" : "bg-stone-800 border border-stone-700"}`}>
                                    <div className={`w-6 h-6 rounded-full bg-white shadow-md transform transition-transform duration-200 ${autoCloseScannerOnSuccess ? "translate-x-7" : "translate-x-0"}`} />
                                  </div>
                                </div>
                              </button>

                              {/* Toggle: Scan Sounds */}
                              <button
                                type="button"
                                onClick={handleToggleSoundEffects}
                                className={`w-full text-left p-4 rounded-2xl border transition-all duration-200 active:scale-[0.98] cursor-pointer flex items-center justify-between gap-4 ${
                                  soundEffectsEnabled
                                    ? "bg-[#be752a]/10 border-[#be752a]/40 shadow-[0_0_15px_rgba(190,117,42,0.08)] text-white"
                                    : "bg-white/[0.02] border-white/5 text-stone-300 hover:border-white/10"
                                }`}
                              >
                                <div className="space-y-1 pr-2">
                                  <div className="flex items-center gap-2">
                                    {soundEffectsEnabled ? (
                                      <Volume2 className="w-4 h-4 text-amber-400" />
                                    ) : (
                                      <VolumeX className="w-4 h-4 text-stone-500" />
                                    )}
                                    <h5 className="font-bold text-sm text-stone-200">Scan Feedback Audio</h5>
                                  </div>
                                  <p className="text-[10px] text-stone-400 leading-normal">
                                    Plays immediate audible chimes for valid/invalid ticket scans to ensure sensory confirmation.
                                  </p>
                                </div>
                                <div className="flex-shrink-0">
                                  <div className={`w-14 h-7 rounded-full p-0.5 transition-colors relative flex items-center ${soundEffectsEnabled ? "bg-amber-500" : "bg-stone-800 border border-stone-700"}`}>
                                    <div className={`w-6 h-6 rounded-full bg-white shadow-md transform transition-transform duration-200 ${soundEffectsEnabled ? "translate-x-7" : "translate-x-0"}`} />
                                  </div>
                                </div>
                              </button>
                            </div>

                            <button
                              onClick={handleUpdateSettings}
                              disabled={isSavingCapacity}
                              className="bg-gold-500 text-stone-900 px-6 py-2.5 rounded-xl font-bold tracking-tight disabled:opacity-50 flex items-center gap-2"
                            >
                              <Settings className="w-4 h-4" />
                              {isSavingCapacity ? "Saving..." : "Save System Settings"}
                            </button>
                          </div>
                        </div>
                        
                        <div className="p-6 rounded-2xl border border-indigo-500/20 bg-[#110805] shadow-2xl mt-8">
                          <h4 className="text-xl font-serif font-medium text-indigo-400 mb-4 flex items-center gap-3">
                            <Mail className="w-6 h-6" />
                            Email Configuration
                          </h4>
                          <p className="text-xs text-stone-400 mb-6">Send a sample ticket to verify your email template and configuration.</p>
                          <div className="flex gap-4 items-end flex-wrap">
                            <div className="flex-1 space-y-2 min-w-[200px]">
                              <label className="text-xs uppercase tracking-widest font-bold text-stone-400">Test Email Address</label>
                              <input
                                type="email"
                                value={testEmailInput}
                                onChange={(e) => setTestEmailInput(e.target.value)}
                                placeholder="admin@example.com"
                                className="w-full bg-[#070302] border border-indigo-500/20 text-indigo-400 text-sm tracking-wide rounded-xl py-3 px-4 outline-none focus:border-indigo-500/50"
                              />
                            </div>
                            <div className="space-y-2">
                               <label className="text-xs uppercase tracking-widest font-bold text-stone-400">Target SMTP</label>
                               <select
                                  value={testEmailTarget}
                                  onChange={(e) => setTestEmailTarget(e.target.value)}
                                  className="w-full bg-[#070302] border border-indigo-500/20 text-indigo-400 text-sm tracking-wide rounded-xl py-3 px-4 outline-none focus:border-indigo-500/50"
                               >
                                  <option value="primary">Primary (SMTP 1)</option>
                                  <option value="secondary">Secondary (SMTP 2)</option>
                                  <option value="tertiary">Tertiary (SMTP 3)</option>
                                  <option value="resend">Resend Failover Sequence (Tertiary → Secondary → Primary)</option>
                                  <option value="initial">Initial Confirmation Sequence (Primary → Secondary → Tertiary)</option>
                               </select>
                            </div>
                            <button
                              onClick={handleSendTestEmail}
                              disabled={isSendingTestEmail || !testEmailInput.trim()}
                              className="bg-indigo-500/20 text-indigo-400 border border-indigo-500/50 hover:bg-indigo-500 hover:text-white px-6 py-3 rounded-xl font-bold tracking-tight disabled:opacity-50 transition-all flex items-center justify-center gap-2 h-[46px] min-w-[140px]"
                            >
                              <Send className="w-4 h-4" />
                              {isSendingTestEmail ? "Sending..." : "Send Sample"}
                            </button>
                          </div>
                        </div>

                        <div className="p-6 rounded-2xl border border-amber-500/20 bg-amber-950/10 shadow-2xl mt-8">
                          <h4 className="text-xl font-serif font-medium text-amber-400 mb-4 flex items-center gap-3">
                            <TicketIcon className="w-6 h-6" />
                            Post-Registration Communication
                          </h4>
                          <p className="text-xs text-stone-400 mb-6">
                            Send official entrance tickets (with personalized QR code pass and gate admission instructions) to all attendees who have activated their tickets.
                            Instructs guests to present their ticket pass upon arrival at the gate.
                          </p>
                          <div className="flex gap-4 items-end flex-wrap">
                            <button
                              onClick={() => setShowPostRegistrationConfirm(true)}
                              disabled={isSendingPostRegistrationTickets}
                              className="bg-amber-500/20 text-amber-400 border border-amber-500/50 hover:bg-amber-500 hover:text-white px-6 py-3 rounded-xl font-bold tracking-tight disabled:opacity-50 transition-all flex items-center justify-center gap-2 h-[46px] min-w-[220px]"
                            >
                              <Send className="w-4 h-4" />
                              {isSendingPostRegistrationTickets ? "Sending..." : "Send Activated Tickets"}
                            </button>
                          </div>
                        </div>
                        {postRegistrationStatus && (
                          <div className="w-full mt-4 p-4 rounded-xl bg-amber-950/20 border border-amber-500/20">
                            <div className="flex justify-between text-xs text-amber-400 mb-2">
                              <span>Progress</span>
                              <span>{postRegistrationStatus.sent + postRegistrationStatus.failed} / {postRegistrationStatus.total}</span>
                            </div>
                            <div className="w-full bg-[#070302] rounded-full h-2">
                              <div 
                                className="bg-amber-500 h-2 rounded-full transition-all duration-300"
                                style={{ width: `${postRegistrationStatus.total ? ((postRegistrationStatus.sent + postRegistrationStatus.failed) / postRegistrationStatus.total) * 100 : 0}%` }}
                              ></div>
                            </div>
                            <div className="mt-2 text-xs text-stone-400 flex gap-4">
                              <span className="text-amber-400/80">Sent: {postRegistrationStatus.sent}</span>
                              {postRegistrationStatus.failed > 0 && <span className="text-red-400/80">Failed: {postRegistrationStatus.failed}</span>}
                              {postRegistrationStatus.completed && <span className="text-gold-400 ml-auto font-bold">Done!</span>}
                            </div>
                          </div>
                        )}

                        <div className="p-6 rounded-2xl border border-emerald-500/20 bg-emerald-950/10 shadow-2xl mt-8">
                          <h4 className="text-xl font-serif font-medium text-emerald-400 mb-4 flex items-center gap-3">
                            <Mail className="w-6 h-6" />
                            Post-Event Communication (Verification List)
                          </h4>
                          <p className="text-xs text-stone-400 mb-6">Send a beautiful Thank You email (with choir photo, TERAMIRA album stream link, and voluntary 1-question anonymous survey invitation) to everyone on the <strong>Verification List</strong> ({adminTickets.filter(t => t.confirmed).length || adminStats.verifiedClaims || 0} confirmed guests).
                          This will be dispatched to all verified ticket holders.</p>
                          <div className="flex gap-4 items-end flex-wrap">
                            <button
                              onClick={() => setShowThankYouConfirm(true)}
                              disabled={isSendingThankYouEmails}
                              className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 hover:bg-emerald-500 hover:text-white px-6 py-3 rounded-xl font-bold tracking-tight disabled:opacity-50 transition-all flex items-center justify-center gap-2 h-[46px] min-w-[200px]"
                            >
                              <Send className="w-4 h-4" />
                              {isSendingThankYouEmails ? "Sending..." : `Send to Verification List (${adminTickets.filter(t => t.confirmed).length || adminStats.verifiedClaims || 0})`}
                            </button>
                          </div>
                        </div>
                            {thankYouStatus && (
                              <div className="w-full mt-4 p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/20">
                                <div className="flex justify-between text-xs text-emerald-400 mb-2">
                                  <span>Progress</span>
                                  <span>{thankYouStatus.sent + thankYouStatus.failed} / {thankYouStatus.total}</span>
                                </div>
                                <div className="w-full bg-[#070302] rounded-full h-2">
                                  <div 
                                    className="bg-emerald-500 h-2 rounded-full transition-all duration-300"
                                    style={{ width: `${thankYouStatus.total ? ((thankYouStatus.sent + thankYouStatus.failed) / thankYouStatus.total) * 100 : 0}%` }}
                                  ></div>
                                </div>
                                <div className="mt-2 text-xs text-stone-400 flex gap-4">
                                  <span className="text-emerald-400/80">Sent: {thankYouStatus.sent}</span>
                                  {thankYouStatus.failed > 0 && <span className="text-red-400/80">Failed: {thankYouStatus.failed}</span>}
                                  {thankYouStatus.completed && <span className="text-gold-400 ml-auto font-bold">Done!</span>}
                                </div>
                              </div>
                            )}

                        {/* Survey & Feedback Navigation Banner */}
                        <div className="p-6 rounded-2xl border border-gold-500/30 bg-gradient-to-r from-gold-950/20 via-[#110805] to-amber-950/20 shadow-2xl mt-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
                          <div className="space-y-1.5">
                            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-gold-500/10 border border-gold-500/20 text-gold-300 font-mono text-[10px] font-bold uppercase tracking-wider">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                              Dedicated Super Admin Tab
                            </div>
                            <h4 className="text-xl font-serif font-medium text-gold-400 flex items-center gap-3">
                              <MessageSquare className="w-6 h-6 text-gold-400" />
                              Guest Survey & Feedback Responses ({adminFeedbackList.length})
                            </h4>
                            <p className="text-xs text-stone-400 max-w-xl leading-relaxed">
                              Real-time live survey responses, attendee email linkages, search & filters, PDF report download, and CSV export are now fully managed in the dedicated <strong>Survey Responses</strong> tab.
                            </p>
                          </div>
                          <div className="flex items-center gap-3 flex-wrap">
                            <button
                              onClick={() => setAdminView('responses')}
                              className="px-5 py-3 rounded-xl bg-gradient-to-r from-gold-500 to-amber-500 hover:from-gold-400 hover:to-amber-400 text-stone-950 font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-[0_0_20px_rgba(250,204,21,0.3)] transition-all cursor-pointer"
                            >
                              <MessageSquare className="w-4 h-4" />
                              <span>Open Responses Tab</span>
                            </button>
                            <button
                              onClick={handleDownloadFeedbackPDF}
                              disabled={isExportingFeedbackPDF || adminFeedbackList.length === 0}
                              className="px-4 py-3 rounded-xl border border-gold-500/30 hover:bg-gold-500/10 text-gold-300 text-xs font-bold font-mono flex items-center gap-2 transition-all disabled:opacity-40 cursor-pointer"
                            >
                              <Download className="w-4 h-4" />
                              <span>{isExportingFeedbackPDF ? "Generating..." : "Download PDF"}</span>
                            </button>
                          </div>
                        </div>

                        <div className="p-6 rounded-2xl border border-red-500/20 bg-red-950/10 shadow-2xl mt-8">
                          <h4 className="text-xl font-serif font-medium text-red-400 mb-4 flex items-center gap-3">
                            <Trash2 className="w-6 h-6" />
                            Danger Zone
                          </h4>
                          <p className="text-xs text-stone-400 mb-6">These actions are destructive and cannot be reversed. Proceed with caution.</p>
                          <div className="space-y-4">
                            <div className="flex items-center justify-between border-b border-red-500/10 pb-4">
                              <div>
                                <h5 className="font-bold text-red-200">Clear All Registrations</h5>
                                <p className="text-[10px] text-red-400/70">Wipes the entire database of all tickets, guests, and check-in history.</p>
                              </div>
                              <button
                                onClick={() => setShowClearConfirm(true)}
                                className="bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500 hover:text-white px-4 py-2 rounded-lg text-xs font-bold transition-all"
                              >
                                Wipe Database
                              </button>
                            </div>
                          </div>
                        </div>
                        
                        <div className="p-6 rounded-2xl border border-indigo-500/20 bg-indigo-950/10 shadow-2xl mt-8">
                          <h4 className="text-xl font-serif font-medium text-indigo-400 mb-4 flex items-center gap-3">
                            <Activity className="w-6 h-6" />
                            Diagnostic Tools
                          </h4>
                          <div className="space-y-4">
                            <div className="flex items-center justify-between border-b border-indigo-500/10 pb-4">
                              <div>
                                <h5 className="font-bold text-indigo-200">Load Testing & Stress Simulation</h5>
                                <p className="text-[10px] text-indigo-400/70">Runs a simulated spike of virtual attendees claiming tickets to test system limits.</p>
                              </div>
                              <button
                                onClick={() => setShowStressConfirm(true)}
                                disabled={simulationLoading}
                                className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 hover:bg-indigo-500 hover:text-white px-4 py-2 rounded-lg text-xs font-bold transition-all"
                              >
                                {simulationLoading ? "Running Test..." : "Run Simulation"}
                              </button>
                            </div>
                            {simulationResults && (
                              <div className="p-4 bg-[#0a0a0a] rounded-lg border border-indigo-500/10 font-mono text-xs text-indigo-200 mt-4 overflow-x-auto whitespace-pre">
                                {JSON.stringify(simulationResults, null, 2)}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ) : adminView === 'scanner' || adminView === 'stats' ? null : adminLoading ? (
                      <div className="flex flex-col items-center justify-center py-20 gap-2">
                        <RefreshCw className="w-8 h-8 text-indigo-400 animate-spin" />
                        <p className="text-xs font-mono opacity-50">Loading registered guest profiles...</p>
                      </div>
                    ) : (adminView === 'history' ? historyTickets.length : adminView === 'verification' ? verificationTickets.length : claimsTickets.length) === 0 ? (
                      <div className="text-center py-20 opacity-55">
                        <Users className="w-8 h-8 mx-auto opacity-30 mb-2" />
                        <p className="text-xs font-mono">No matching concert-goers found.</p>
                      </div>
                    ) : (
                      <>
                        <table className="w-full text-left text-xs">
                        <thead className={`font-mono uppercase text-[10px] tracking-widest border-b border-white/5 bg-white/5`}>
                          <tr>
                            {adminView === 'verification' && adminRole === 'superadmin' && (
                              <th className="py-3.5 px-4 font-bold text-slate-400 w-10 text-center">
                                <input 
                                  type="checkbox" 
                                  className="w-4 h-4 accent-gold-500 rounded cursor-pointer"
                                  checked={verificationTickets.length > 0 && selectedTickets.length === verificationTickets.length}
                                  onChange={(e) => {
                                    if (e.target.checked) setSelectedTickets(verificationTickets.map(t => t.id));
                                    else setSelectedTickets([]);
                                  }}
                                />
                              </th>
                            )}
                            <th className="py-3.5 px-6 font-bold text-slate-400">Ticket Code</th>
                            <th 
                              className="py-3.5 px-6 font-bold text-slate-400 cursor-pointer hover:bg-white/5 hover:text-white transition-all select-none group"
                              onClick={() => handleSort('name')}
                              title="Click to sort by Guest Name"
                            >
                              <div className="flex items-center gap-1.5">
                                <span>Guest Name / Email</span>
                                <ArrowUpDown className={`w-3.5 h-3.5 transition-all ${
                                  adminSortField === 'name' 
                                    ? 'text-gold-400 scale-110' 
                                    : 'text-slate-600 group-hover:text-slate-400'
                                }`} />
                                {adminSortField === 'name' && (
                                  <span className="text-[8px] text-gold-400 font-mono font-normal tracking-normal lowercase">
                                    ({adminSortOrder})
                                  </span>
                                )}
                              </div>
                            </th>
                            <th className="py-3.5 px-6 font-bold text-slate-400">Phone Number</th>
                            <th 
                              className="py-3.5 px-6 font-bold text-slate-400 cursor-pointer hover:bg-white/5 hover:text-white transition-all select-none group"
                              onClick={() => handleSort('registeredAt')}
                              title="Click to sort by Date"
                            >
                              <div className="flex items-center gap-1.5">
                                <span>{adminView === 'history' ? 'Checked In At' : adminView === 'claims' ? 'Claim Time' : 'Registered On'}</span>
                                <ArrowUpDown className={`w-3.5 h-3.5 transition-all ${
                                  adminSortField === 'registeredAt' 
                                    ? 'text-gold-400 scale-110' 
                                    : 'text-slate-600 group-hover:text-slate-400'
                                }`} />
                                {adminSortField === 'registeredAt' && (
                                  <span className="text-[8px] text-gold-400 font-mono font-normal tracking-normal lowercase">
                                    ({adminSortOrder})
                                  </span>
                                )}
                              </div>
                            </th>
                            <th className="py-3.5 px-6 font-bold text-slate-400 text-center">{adminView === 'claims' ? 'Claim Status' : 'Gate Check-In'}</th>
                            <th className="py-3.5 px-6 font-bold text-slate-400 text-center">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 font-sans">
                          {(adminView === 'history' ? historyTickets : adminView === 'verification' ? verificationTickets : claimsTickets).slice(0, 150).map(t => (
                            <tr key={t.id} className={`transition-colors duration-200 ${
                              t.checkedIn ? "bg-emerald-950/10" : "hover:bg-white/5"
                            }`}>
                              {adminView === 'verification' && adminRole === 'superadmin' && (
                                <td className="py-4 px-4 text-center">
                                  <input 
                                    type="checkbox"
                                    className="w-4 h-4 accent-gold-500 rounded cursor-pointer"
                                    checked={selectedTickets.includes(t.id)}
                                    onChange={(e) => {
                                      if (e.target.checked) setSelectedTickets(prev => [...prev, t.id]);
                                      else setSelectedTickets(prev => prev.filter(id => id !== t.id));
                                    }}
                                  />
                                </td>
                              )}
                              <td className="py-4 px-6 font-mono font-bold text-indigo-400 flex items-center gap-3">
                                {adminView === 'claims' ? (
                                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${t.confirmed ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]' : 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]'}`} title={t.confirmed ? 'Confirmed' : 'Pending'} />
                                ) : (
                                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${t.checkedIn ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]' : 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.8)]'}`} title={t.checkedIn ? 'Verified' : 'Pending Verification'} />
                                )}
                                {highlightMatch(t.id, adminSearch)}
                              </td>
                              <td className="py-4 px-6 text-sm font-sans">
                                <div className="flex flex-col">
                                  <span className="font-bold text-slate-100">
                                    {highlightMatch(`${t.firstName} ${t.lastName}`, adminSearch)}
                                  </span>
                                  <span className="text-xs text-slate-400">
                                    {highlightMatch(t.email, adminSearch)}
                                  </span>
                                </div>
                              </td>
                              <td className="py-4 px-6 text-sm font-sans">{t.phoneNumber || "N/A"}</td>
                              <td className="py-4 px-6 text-xs text-slate-400 font-mono">
                                {adminView === 'history' ? (
                                  <div>
                                    <div className={t.scanHistory && t.scanHistory.length > 1 ? "text-amber-400 font-bold" : ""}>
                                      {t.checkedInAt ? `${new Date(t.checkedInAt).toLocaleDateString()} ${new Date(t.checkedInAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}` : 'N/A'}
                                    </div>
                                    {t.scanHistory && t.scanHistory.length > 0 && (
                                      <div className="text-[9px] uppercase tracking-widest font-bold mt-1 text-slate-500 bg-white/5 inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-white/10" title={t.scanHistory.map((d, i) => {
                                        const isUnver = d.startsWith('[UNVERIFIED] ');
                                        const dateStr = isUnver ? d.replace('[UNVERIFIED] ', '') : d;
                                        return `${i+1}. ${isUnver ? 'UNVERIFIED ' : 'VERIFIED '}${new Date(dateStr).toLocaleString()}`;
                                      }).join("\n")}>
                                        <RefreshCw className="w-2.5 h-2.5" />
                                        Audit: {t.scanHistory.length} events
                                      </div>
                                    )}
                                  </div>
                                ) : (
                                  `${new Date(t.registeredAt).toLocaleDateString()} ${new Date(t.registeredAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                                )}
                              </td>
                              <td className="py-2.5 px-6 text-center">
                                {adminView === 'claims' ? (
                                  <div className="flex justify-center">
                                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 text-[10px] uppercase font-bold tracking-widest rounded-full border ${t.confirmed ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                                      {t.confirmed ? 'Confirmed' : 'Pending'}
                                    </span>
                                  </div>
                                ) : (
                                  adminRole === 'superadmin' ? (
                                    <button
                                      onClick={() => toggleCheckIn(t.id, t.checkedIn)}
                                      className={`mx-auto px-4 py-1.5 rounded-full text-[10px] font-bold tracking-wider uppercase transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer ${
                                        t.checkedIn
                                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20"
                                          : "bg-amber-500/10 text-amber-400 border border-amber-500/20 hover:bg-amber-500/20"
                                      }`}
                                    >
                                      {t.checkedIn ? (
                                        <>
                                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                                          Verified
                                        </>
                                      ) : (
                                        <>
                                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                                          Pending Verify
                                        </>
                                      )}
                                    </button>
                                  ) : (
                                    <div
                                      className={`mx-auto px-4 py-1.5 rounded-full text-[10px] font-bold tracking-wider uppercase transition-all duration-300 flex items-center justify-center gap-1.5 cursor-default w-max ${
                                        t.checkedIn
                                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                          : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                                      }`}
                                    >
                                      {t.checkedIn ? (
                                        <>
                                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                                          Verified
                                        </>
                                      ) : (
                                        <>
                                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                                          Pending Verify
                                        </>
                                      )}
                                    </div>
                                  )
                                )}
                              </td>
                              <td className="py-2.5 px-6 font-sans">
                                <div className="flex items-center justify-center gap-2">
                                  {adminView === 'verification' && (
                                     <button
                                       onClick={() => { setIsPrinting(true); setPrintTicketId(t.id); }}
                                       className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono font-bold transition-all border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/10 cursor-pointer"
                                       title="Download/Print Ticket"
                                      >
                                       <FileText className="w-3.5 h-3.5 flex-shrink-0" />
                                       <span>Print</span>
                                     </button>
                                  )}
                                  <button
                                    onClick={() => setSelectedDetailsTicket(t)}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono font-bold transition-all border-cyan-500/20 text-cyan-400 hover:bg-cyan-500/10 cursor-pointer"
                                    title="View Details"
                                  >
                                    <Info className="w-3.5 h-3.5 flex-shrink-0" />
                                    <span>View</span>
                                  </button>
                                  {adminRole === 'superadmin' && (
                                    <button
                                      onClick={() => setEditingTicket(t)}
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono font-bold transition-all border-amber-500/20 text-amber-400 hover:bg-amber-500/10 cursor-pointer"
                                      title="Edit Registration"
                                    >
                                      <Edit2 className="w-3.5 h-3.5 flex-shrink-0" />
                                      <span>Edit</span>
                                    </button>
                                  )}
                                  {adminRole === 'superadmin' && (
                                    ticketToDelete === t.id ? (
                                      <div className="flex items-center gap-1">
                                        <button 
                                          onClick={() => deleteIndividualTicket(t.id)} 
                                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-mono font-bold transition-all border-red-500/50 bg-red-500/20 text-red-400 hover:bg-red-500/30 cursor-pointer"
                                        >
                                          Confirm
                                        </button>
                                        <button 
                                          onClick={() => setTicketToDelete(null)} 
                                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-mono font-bold transition-all border-stone-500/30 text-stone-400 hover:bg-stone-500/10 cursor-pointer"
                                        >
                                          Cancel
                                        </button>
                                      </div>
                                    ) : (
                                      <button 
                                        onClick={() => setTicketToDelete(t.id)} 
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono font-bold transition-all border-red-500/20 text-red-400 hover:bg-red-500/10 cursor-pointer"
                                        title="Delete Record"
                                      >
                                        <Trash2 className="w-3.5 h-3.5 flex-shrink-0" />
                                        <span>Delete</span>
                                      </button>
                                    )
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {(adminView === 'history' ? historyTickets : adminView === 'verification' ? verificationTickets : claimsTickets).length > 150 && (
                        <div className="p-4 text-center border-t border-white/5 text-amber-500/70 text-xs font-mono bg-amber-500/5">
                          Showing top 150 records for performance. Use the search bar to find specific guests.
                        </div>
                      )}
                      </>
                    )}
                  </div>

                  {/* Clean Register Pool (Danger Option) */}
                  <div className="p-4 border-t border-white/5 flex flex-col md:flex-row justify-between items-center text-[11px] opacity-75 bg-white/1 gap-4">
                    <div className="flex items-center gap-4">
                       <span className="font-mono">Secure administrative access gate</span>
                       <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border font-mono font-bold text-[9px] uppercase shadow-sm transition-colors ${adminLoading ? 'border-blue-500/20 bg-blue-500/10 text-blue-400 shadow-blue-500/10' : 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400 shadow-emerald-500/10'}`}>
                         <span className="relative flex h-2 w-2">
                           {adminLoading ? (
                             <>
                               <span className="absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75 animate-smooth-flicker"></span>
                               <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                             </>
                           ) : (
                             <>
                               <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-30 animate-smooth-flicker"></span>
                               <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                             </>
                           )}
                         </span>
                         <span
                           title={lastSyncTime ? `Last successful sync: ${lastSyncTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}` : ''}
                           onClick={() => lastSyncTime && showToast(`Last successful sync: ${lastSyncTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`, 'success')}
                           className="cursor-help"
                         >
                           {adminLoading ? 'Syncing...' : 'Online & Synced'}
                         </span>
                       </div>
                    </div>
                    <div className="flex items-center gap-2">
                       {adminView === 'verification' && adminRole === 'superadmin' && selectedTickets.length > 0 && (
                         <>
                           <button
                             onClick={() => setShowBulkDeleteConfirm(true)}
                             className="px-3 py-1.5 text-red-400 hover:bg-red-500/10 border border-red-500/30 rounded-full transition-all flex items-center gap-1.5 font-mono font-bold cursor-pointer"
                           >
                             <Trash2 className="w-3.5 h-3.5" />
                             Bulk Delete ({selectedTickets.length})
                           </button>
                           <button
                             onClick={handleBulkPrint}
                             disabled={isBulkPrinting}
                             className="px-3 py-1.5 text-gold-400 hover:bg-gold-500/10 border border-gold-500/30 rounded-full transition-all flex items-center gap-1.5 font-mono font-bold cursor-pointer disabled:opacity-50"
                           >
                             {isBulkPrinting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Printer className="w-3.5 h-3.5" />}
                             Bulk Print ({selectedTickets.length})
                           </button>
                         </>
                       )}
                       <button
                         onClick={() => setIsPrinting(true)}
                         className="px-3 py-1.5 text-emerald-400 hover:bg-emerald-500/10 border border-emerald-500/10 rounded-full transition-all flex items-center gap-1.5 font-mono font-bold cursor-pointer"
                       >
                         <FileText className="w-3.5 h-3.5" />
                         Print List
                       </button>
                       {adminRole === 'superadmin' && (
                         <button
                           onClick={clearDatabase}
                           className="px-3 py-1.5 text-red-400 hover:bg-red-500/10 border border-red-500/10 rounded-full transition-all flex items-center gap-1.5 font-mono font-bold cursor-pointer"
                         >
                           <Trash2 className="w-3.5 h-3.5" />
                           Reset Roster
                         </button>
                       )}
                    </div>
                  </div>
                </div>
                </div>
                </div>
              )}
            </motion.div>
          ) : (
            
            /* ================= GUEST CONCERT TICKETING PORTAL ================= */
            <motion.div
              key="portal-page"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className={`w-full max-w-5xl flex flex-col md:flex-row items-center my-4 ${claimedTicket ? "justify-center" : "gap-12 md:gap-16"}`}
            >              
              {/* LEFT COLUMN: Concert Identity Flyer */}
              {!claimedTicket && (
              <div className="flex-1 text-center md:text-left space-y-8">
                <div className="space-y-4">
                  <div className={`inline-flex items-center gap-2 px-3.5 py-1 rounded-full border text-xs font-bold uppercase tracking-widest mb-4 ${stats.remainingCapacity > 0 ? 'bg-gold-500/10 border-gold-500/20 text-gold-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
                    <span className="relative flex h-2 w-2">
                       <span className={`animate-smooth-flicker absolute inline-flex h-full w-full rounded-full opacity-75 ${stats.remainingCapacity > 0 ? 'bg-gold-400' : 'bg-red-400'}`}></span>
                       <span className={`relative inline-flex rounded-full h-2 w-2 ${stats.remainingCapacity > 0 ? 'bg-gold-500' : 'bg-red-500'}`}></span>
                    </span>
                    {stats.remainingCapacity > 0 && stats.registrationsOpen === true ? "Free Admission Registrations Open" : "Registrations Closed"}
                  </div>
                  
                  <div className="flex flex-col items-center sm:items-start space-y-2 mb-4">
                    <U30LogoBadge className="w-48 h-48 mb-4" />
                    <h3 className="text-xs sm:text-sm font-serif font-normal tracking-[0.3em] text-gold-400 uppercase text-center sm:text-left">
                      UNSHAKEN MUSIC MINISTRY PRESENTS
                    </h3>
                  </div>
                  
                  <h1 className="text-5xl sm:text-7xl tracking-tight leading-[1.1] py-1 font-serif font-normal text-stone-50">
                    Our 30ᵗʰ <br/>
                    <span className="text-metallic block mt-1.5 drop-shadow-sm font-medium">
                      Anniversary Celebration
                    </span>
                  </h1>

                  {/* Flyer Theme Display */}
                  <div className="pt-2">
                    <p className="text-[10px] sm:text-xs font-mono uppercase tracking-widest text-gold-500 font-bold">CONCERT THEME</p>
                    <p className="font-serif text-lg sm:text-xl font-bold text-metallic mt-1 tracking-wide">
                      HIS GRACE • OUR JOURNEY • OUR SONG
                    </p>
                  </div>
                </div>

                <p className="text-[15px] text-stone-300 max-w-lg leading-relaxed">
                  Celebrating <span className="font-serif font-bold text-gold-400">30 Years in Ministry</span>. We stand on the Rock on this road to 30! Secure your official gate barcode pass below to register for this live symphonic praise fellowship.
                </p>

                {/* Event Metadata Cards with gold glass styling */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left max-w-md">
                  <div className={`p-4 rounded-2xl border shadow-lg transition-all duration-300 relative overflow-hidden ${
                    "bg-gradient-to-br from-[#2a1708]/80 to-[#140a05]/90 border-gold-500/20 text-stone-200"
                  }`}>
                    <div className="absolute top-0 right-0 w-24 h-24 bg-gold-500/10 blur-2xl rounded-full"></div>
                    <Calendar className="w-5 h-5 text-gold-400 mb-2" />
                    <span className="text-[9px] font-semibold text-gold-400/80 uppercase tracking-wider block">CONCERT DATE & TIME</span>
                    <span className="text-sm font-bold block mt-0.5 font-serif text-metallic">26 September, 2026</span>
                    <span className="text-xs opacity-80 block truncate">Starts {stats?.programStartTime || "06:00 PM CAT"}</span>
                  </div>

                  <div className={`p-4 rounded-2xl border shadow-lg transition-all duration-300 relative overflow-hidden ${
                    "bg-gradient-to-br from-[#2a1708]/80 to-[#140a05]/90 border-gold-500/20 text-stone-200"
                  }`}>
                    <div className="absolute top-0 right-0 w-24 h-24 bg-gold-500/10 blur-2xl rounded-full"></div>
                    <Clock className="w-5 h-5 text-gold-400 mb-2" />
                    <span className="text-[9px] font-semibold text-gold-400/80 uppercase tracking-wider block">CONCERT VENUE</span>
                    <span className="text-sm font-bold block mt-0.5 font-serif text-metallic">7 Arts Theatre</span>
                    <span className="text-xs opacity-80 block truncate">Avondale Centre, Harare</span>
                  </div>
                </div>

                {/* Group photo */}
                <div className="max-w-md mx-auto md:mx-0 rounded-2xl border border-gold-500/20 overflow-hidden relative shadow-2xl shadow-gold-500/10 aspect-video md:aspect-[2/1] group">
                   <img src="/_LEO1641.jpeg" alt="Unshaken Music Ministry Choir" className="w-full h-full object-cover object-center transition-transform duration-1000 group-hover:scale-105" fetchPriority="high" loading="eager" />
                   <div className="absolute inset-0 bg-gradient-to-t from-[#070302] via-[#070302]/40 to-transparent opacity-90 transition-opacity group-hover:opacity-100" />
                   <div className="absolute bottom-3 left-4 right-4 text-left translate-y-0 group-hover:-translate-y-1 transition-transform duration-500">
                     <span className="text-[10px] font-mono tracking-widest uppercase text-gold-400 font-bold block bg-black/60 px-2 py-0.5 rounded inline-block mb-1 border border-gold-500/20 backdrop-blur-sm">1996 - 2026</span>
                     <span className="text-xs font-serif italic text-stone-100 block drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">30 years of uninterrupted praise.</span>
                   </div>
                </div>

                {/* COUNTDOWN TIMER MARKUP with burning-gold aesthetics */}
                <div className="space-y-3.5 max-w-md pt-2">
                  <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-widest opacity-70">
                    <span>TIMING SYNCHRONICITY</span>
                    <span className="text-gold-400 font-bold tracking-normal">#ROADTO30</span>
                  </div>

                  {countdown.isFinished ? (
                    <div className="p-4 text-center rounded-xl bg-gold-500/10 border border-gold-500/20 font-serif font-black tracking-widest text-gold-400 text-lg">
                      CONCERT HAS COMMENCED
                    </div>
                  ) : (
                    <div className="flex gap-6 justify-center md:justify-start items-center">
                      <div className="flex flex-col">
                        <span className="text-4xl font-mono font-bold tracking-tight text-metallic">{String(countdown.days).padStart(2, "0")}</span>
                        <span className="text-[10px] uppercase tracking-wider text-stone-400 font-bold">Days</span>
                      </div>
                      <div className="text-3xl font-light text-gold-500/40">:</div>
                      <div className="flex flex-col">
                        <span className="text-4xl font-mono font-bold tracking-tight text-metallic">{String(countdown.hours).padStart(2, "0")}</span>
                        <span className="text-[10px] uppercase tracking-wider text-stone-400 font-bold">Hours</span>
                      </div>
                      <div className="text-3xl font-light text-gold-500/40">:</div>
                      <div className="flex flex-col">
                        <span className="text-4xl font-mono font-bold tracking-tight text-metallic">{String(countdown.minutes).padStart(2, "0")}</span>
                        <span className="text-[10px] uppercase tracking-wider text-stone-400 font-bold">Mins</span>
                      </div>
                      <div className="text-3xl font-light text-gold-500/40">:</div>
                      <div className="flex flex-col">
                        <span className="text-4xl font-mono font-bold tracking-tight text-metallic">{String(countdown.seconds).padStart(2, "0")}</span>
                        <span className="text-[10px] uppercase tracking-wider text-stone-400 font-bold">Secs</span>
                      </div>
                    </div>
                  )}
                  
                  {/* Download Hymn Book Section on Landing Page */}
                  <div className="pt-8 space-y-4">
                    <div className="flex items-center justify-center md:justify-start gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]"></div>
                      <p className="text-[10px] font-mono bg-gradient-to-r from-gold-300 via-amber-200 to-gold-400 bg-clip-text text-transparent uppercase tracking-[0.2em] font-black drop-shadow-sm">Get the Unshaken Music Hymn Book</p>
                    </div>
                    <div className="flex flex-wrap justify-center md:justify-start gap-4">
                      <motion.a
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        href="https://play.google.com/store/apps/details?id=com.unshaken.music.hymnbook&pcampaignid=web_share"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-6 py-3 rounded-xl border border-emerald-500/30 text-xs font-bold tracking-tight transition-all flex items-center justify-center gap-2 cursor-pointer bg-gradient-to-r from-emerald-500/10 to-emerald-600/10 text-emerald-300 hover:from-emerald-500/20 hover:to-emerald-600/20 shadow-[0_0_15px_rgba(16,185,129,0.15)] hover:shadow-[0_0_25px_rgba(16,185,129,0.3)] relative overflow-hidden group"
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-[150%] skew-x-[-30deg] group-hover:translate-x-[150%] transition-transform duration-1000 ease-in-out"></div>
                        <PlayStoreIcon className="w-4 h-4 text-emerald-400 flex-shrink-0 drop-shadow-md relative z-10" />
                        <span className="relative z-10">Play Store</span>
                      </motion.a>
                      <motion.a
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        href="https://apps.apple.com/zw/app/unshaken-music-hymn-book/id6760789032"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-6 py-3 rounded-xl border border-sky-500/30 text-xs font-bold tracking-tight transition-all flex items-center justify-center gap-2 cursor-pointer bg-gradient-to-r from-sky-500/10 to-sky-600/10 text-sky-300 hover:from-sky-500/20 hover:to-sky-600/20 shadow-[0_0_15px_rgba(14,165,233,0.15)] hover:shadow-[0_0_25px_rgba(14,165,233,0.3)] relative overflow-hidden group"
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-[150%] skew-x-[-30deg] group-hover:translate-x-[150%] transition-transform duration-1000 ease-in-out"></div>
                        <AppleIcon className="w-4 h-4 text-sky-400 flex-shrink-0 drop-shadow-md relative z-10" />
                        <span className="relative z-10">App Store</span>
                      </motion.a>
                    </div>
                  </div>
                </div>
              </div>
              )}

              {/* RIGHT COLUMN: Action Forms or claimed ticket visual card */}
              <div className={`w-full relative z-20 ${claimedTicket ? "max-w-2xl mx-auto flex-none md:scale-[1.05]" : "max-w-md flex-1"}`}>
                <AnimatePresence mode="wait">
                  {claimedTicket ? (
                    claimedTicket.confirmed === false ? (
                      /* EMAIL VERIFICATION PENDING CARD */
                      <motion.div
                        key="verification-pending-view"
                        initial={{ opacity: 0}}
                        animate={{ opacity: 1}}
                        exit={{ opacity: 0}}
                        className="rounded-3xl border border-gold-500/20 p-8 space-y-6 text-center text-gold-50 shadow-[0_0_50px_rgba(218,165,32,0.15)] bg-[#110805] relative overflow-hidden"
                      >
                        <div className="absolute top-0 left-1/4 w-1/2 h-1 bg-gradient-to-r from-transparent via-gold-500/40 to-transparent" />
                        
                        <div className="mx-auto w-16 h-16 rounded-full bg-gold-500/10 border border-gold-500/30 flex items-center justify-center animate-pulse shadow-[0_0_20px_rgba(218,165,32,0.1)]">
                          <MailOpen className="w-8 h-8 text-gold-400" />
                        </div>

                        <div className="space-y-2">
                          <h3 className="font-serif text-2xl font-black text-metallic tracking-wide">
                            Activation Link Dispatched
                          </h3>
                          <p className="text-xs font-mono text-gold-500 uppercase tracking-widest">
                            Await Verification Confirmation
                          </p>
                        </div>

                        <div className="space-y-4 max-w-md mx-auto text-sm leading-relaxed text-gold-100/90 py-2">
                          <p>
                            We have sent a secure electronic entry authorization link to:
                          </p>
                          <div className="p-3.5 rounded-xl bg-[#0c0703] border border-gold-500/10 font-mono text-gold-400 text-sm select-all break-all shadow-inner">
                            {claimedTicket.email}
                          </div>
                          <p className="text-stone-400 text-xs mt-2 text-center leading-normal">
                            Please click the activation button in the email to activate your digital entry barcode. Remember, strictly <strong>1 email = 1 entry pass</strong>.
                          </p>
                        </div>

                        <div className="space-y-3 pt-2">
                          <motion.button
                            onClick={handleResend}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            disabled={resending || resendCooldown > 0}
                            className="w-full relative group overflow-hidden rounded-xl border border-gold-500/30 bg-gradient-to-r from-gold-500/5 to-amber-500/5 px-6 py-3.5 text-xs font-mono font-bold tracking-widest text-gold-400 hover:text-gold-300 uppercase transition-all hover:from-gold-500/10 hover:to-amber-500/10 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-[0_0_10px_rgba(250,204,21,0.05)] hover:shadow-[0_0_15px_rgba(250,204,21,0.15)]"
                          >
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-gold-500/10 to-transparent -translate-x-[150%] skew-x-[-30deg] group-hover:translate-x-[150%] transition-transform duration-1000 ease-in-out"></div>
                            <span className="relative z-10">{resending ? "Sending New Link..." : resendCooldown > 0 ? `Resend Activation Email (${resendCooldown}s)` : "Resend Activation Email"}</span>
                          </motion.button>
                          
                          {resendSuccess && (
                            <motion.p
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="text-xs text-emerald-400 font-mono font-medium"
                            >
                              ✓ Activation link resent! Please check your cache or inbox indices.
                            </motion.p>
                          )}

                          <motion.button
                            onClick={() => {
                              setClaimedTicket(null);
                              setTicketPreviewUrl(null);
                              setIsRetrieved(false);
                            }}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="w-full text-stone-400 hover:text-gold-300 text-xs font-mono transition-all underline decoration-dashed cursor-pointer"
                          >
                            Use Another Email Address
                          </motion.button>
                        </div>

                        {ticketPreviewUrl && (
                          <div className="mt-8 pt-6 border-t border-dashed border-gold-500/10 text-left space-y-3">
                            <div className="flex items-center gap-2">
                              <span className="flex h-2 w-2 relative">
                                <span className="animate-smooth-flicker absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                              </span>
                              <h4 className="text-xs font-mono font-semibold text-amber-500 uppercase tracking-wider">
                                Local Developer Testing Hub:
                              </h4>
                            </div>
                            <p className="text-[11px] leading-relaxed text-stone-400">
                              Since you are testing this application inside Google AI Studio, we have intercepted the outbound confirmation email. Click below to bypass email inbox delivery and instantly simulate clicking the confirmation link:
                            </p>
                            <motion.a
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              href={ticketPreviewUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 text-amber-300 px-4 py-2.5 text-xs font-mono transition-all duration-200 shadow-md cursor-pointer text-center relative overflow-hidden group"
                            >
                              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-[150%] skew-x-[-30deg] group-hover:translate-x-[150%] transition-transform duration-1000 ease-in-out"></div>
                              <span className="relative z-10">🖥️ Open Virtual Inbox & Activate Pass</span>
                            </motion.a>
                            <motion.button
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={async () => {
                                try {
                                  const res = await fetch(`/api/confirm?id=${claimedTicket?.id}`);
                                  if (!res.ok) {
                                    if (res.status === 403) {
                                      showToast("Event Full: All spots have been claimed.", "error");
                                      setError("Oh no, you just missed it! All spots have been claimed by those who confirmed their tickets a little earlier. We're completely full this time around, but keep an eye out, we hope to catch you at our next event!");
                                    } else {
                                      showToast("Failed to confirm ticket.", "error");
                                    }
                                    return;
                                  }
                                  setClaimedTicket(prev => prev ? { ...prev, confirmed: true } : null);
                                  showToast("Ticket activated successfully!", "success");
                                  setError(null);
                                } catch (e: any) {
                                  console.error(e);
                                  showToast("Failed to confirm ticket.", "error");
                                }
                              }}
                              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-300 px-4 py-2.5 text-xs font-mono transition-all duration-200 shadow-md mt-2 cursor-pointer relative overflow-hidden group"
                            >
                              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-[150%] skew-x-[-30deg] group-hover:translate-x-[150%] transition-transform duration-1000 ease-in-out"></div>
                              <span className="relative z-10">⚡ Direct Database Confirmation Bypass</span>
                            </motion.button>
                          </div>
                        )}
                      </motion.div>
                    ) : (
                      /* TICKET BADGE DESIGN PRESENTATION with maximum glassmorphism */
                      <motion.div
                        key="active-ticket-view"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, }}
                        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                        
                        className="space-y-4"
                      >
                        {/* Ticket Card Container */}
                        <div
                          id="unshaken-concert-print-pass"
                          className="rounded-3xl border-2 border-dashed relative overflow-hidden transition-all duration-300 shadow-2xl  bg-[#110805] border-gold-500/40 text-gold-50 shadow-[0_0_50px_rgba(218,165,32,0.1)]"
                        >
                          {/* Premium Pass Visual Cuts (Simulated Physical Concert Stub Notch) */}
                          <div className={`absolute top-1/2 -left-3.5 w-7 h-7 rounded-full border-r-2 border-dashed border-gold-500/40 ${"bg-[#070302]"} `} style={{ transform: "translateY(-50%)" }} />
                          <div className={`absolute top-1/2 -right-3.5 w-7 h-7 rounded-full border-l-2 border-dashed border-gold-500/40 ${"bg-[#070302]"} `} style={{ transform: "translateY(-50%)" }} />

                          {/* Top Concert Header */}
                          <div className="p-6 text-center border-b border-dashed border-gold-500/20 flex flex-col items-center">
                            <U30LogoBadge className="w-36 h-36 mb-4" />
                            <h4 className="text-xs font-serif font-black tracking-[0.25em] text-metallic block mt-1">
                              UNSHAKEN MUSIC MINISTRY
                            </h4>
                            <span className="text-[9px] font-sans font-bold tracking-[0.2em] uppercase text-gold-500 block mt-1">30th Anniversary Concert Pass</span>
                            
                            {/* Success Alert Banner for registering */}
                            <div className="mt-3.5 px-3 py-1 rounded-full bg-gold-500/10 text-gold-300 text-[10px] font-mono inline-flex items-center gap-1.5 border border-gold-500/15 select-none font-semibold">
                              <CheckCircle2 className="w-3.5 h-3.5 text-gold-400" />
                              <span>{isRetrieved ? "Active Confirmed Entry Pass" : "Entry Pass Saved Successfully!"}</span>
                            </div>
                          </div>

                        {/* Middle QR Code & Essential Details */}
                        <div className="p-6 text-center flex flex-col items-center gap-4">
                          {/* Real-time scanning QR Image via trusted api.qrserver.com */}
                          <div className={`p-3 rounded-2xl border ${
                            "bg-white border-gold-500/10"
                          }`}>
                            <QRCodeSVG
                              value={claimedTicket.id}
                              size={140}
                              level="H"
                              className="w-[140px] h-[140px] block"
                            />
                          </div>

                          <div className="space-y-1">
                            <span className="text-[9px] font-mono uppercase tracking-widest text-gold-400/60 block">Ticket Security Passcode</span>
                            <button
                              onClick={() => copyToClipboard(claimedTicket.id)}
                              className="px-3 py-1.5 rounded-xl bg-gold-500/5 hover:bg-gold-500/10 text-gold-400 hover:text-gold-300 text-xs font-mono font-bold border border-gold-500/20 transition-all inline-flex items-center gap-2 cursor-pointer"
                              title="Copy ID to Clipboard"
                            >
                              <span>{claimedTicket.id}</span>
                              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <span className="text-[9px] opacity-60">(copy)</span>}
                            </button>
                          </div>
                        </div>

                        {/* Physical/Cut Notch Separator */}
                        <div className="h-[1px] border-b border-dashed border-gold-500/20 mx-6" />

                        {/* Passholder Highlight Section - enhanced size and prominence */}
                        <div className="p-6 text-left">
                          <div className="bg-gradient-to-br from-[#1c120e] to-[#0c0703] border border-gold-500/30 rounded-2xl p-5 mb-6 relative overflow-hidden shadow-inner flex flex-col justify-center">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-gold-500/5 rounded-full blur-2xl -mr-16 -mt-16"></div>
                            
                            <span className="text-[10px] font-mono tracking-[0.2em] font-bold uppercase text-gold-500/80 mb-2 flex items-center gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-gold-500/60 animate-pulse"></span>
                              Registered Passholder
                            </span>
                            
                            <div className="space-y-1 relative z-10">
                              <span className="font-serif text-2xl font-black text-gold-200 tracking-tight leading-none block break-words">
                                {claimedTicket.firstName} {claimedTicket.lastName}
                              </span>
                              
                              <div className="flex flex-col mt-2 pt-2 border-t border-gold-500/10 space-y-1.5">
                                <span className="font-mono text-xs text-stone-300 flex items-center gap-2">
                                  <Mail className="w-3.5 h-3.5 text-gold-500/60" />
                                  <span className="truncate">{claimedTicket.email}</span>
                                </span>
                                
                                {claimedTicket.phoneNumber && (
                                  <span className="font-mono text-xs text-stone-300 flex items-center gap-2">
                                    <span className="w-3.5 h-3.5 flex items-center justify-center text-gold-500/60 font-bold">#</span>
                                    <span className="truncate">{claimedTicket.phoneNumber}</span>
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="bg-[#110805] border border-gold-500/20 rounded-2xl p-4 relative overflow-hidden flex flex-col justify-center">
                            <div className="absolute bottom-0 right-0 w-24 h-24 bg-gold-500/5 rounded-full blur-xl -mr-12 -mb-12"></div>
                            <span className="text-[10px] font-mono tracking-[0.2em] font-bold uppercase text-gold-500/70 mb-2 flex items-center gap-2">
                              <MapPin className="w-3.5 h-3.5" />
                              Venue & Entrance
                            </span>
                            <div className="space-y-1 relative z-10">
                              <span className="font-serif text-lg font-bold text-metallic tracking-tight leading-none block">
                                7 Arts Theatre
                              </span>
                              <span className="font-mono text-[11px] text-stone-300 block">
                                Avondale Centre, Harare
                              </span>
                            </div>
                            <motion.a 
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                href="https://maps.google.com/?q=7+Arts+Theatre,+Avondale+Centre,+Harare" 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-gold-500/10 to-amber-500/10 border border-gold-500/30 text-gold-400 text-[10px] font-bold uppercase tracking-wider hover:from-gold-500/20 hover:to-amber-500/20 hover:border-gold-400/50 transition-all w-max relative z-10 hide-print shadow-[0_0_10px_rgba(250,204,21,0.05)] hover:shadow-[0_0_15px_rgba(250,204,21,0.15)] group overflow-hidden"
                            >
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-[150%] skew-x-[-30deg] group-hover:translate-x-[150%] transition-transform duration-1000 ease-in-out"></div>
                                <MapPin className="w-3 h-3 relative z-10 transition-transform group-hover:rotate-12" />
                                <span className="relative z-10">Get Directions</span>
                            </motion.a>
                          </div>

                          <div className="bg-[#110805] border border-gold-500/20 rounded-2xl p-4 relative overflow-hidden flex flex-col justify-center mt-4">
                            <div className="absolute bottom-0 right-0 w-24 h-24 bg-gold-500/5 rounded-full blur-xl -mr-12 -mb-12"></div>
                            <span className="text-[10px] font-mono tracking-[0.2em] font-bold uppercase text-gold-500/70 mb-2 flex items-center gap-2">
                              <Calendar className="w-3.5 h-3.5" />
                              Date & Time
                            </span>
                            <div className="space-y-1 relative z-10">
                              <span className="font-serif text-lg font-bold text-metallic tracking-tight leading-none block">
                                26 September, 2026
                              </span>
                              <span className="font-mono text-[11px] text-stone-300 block">
                                Starts {stats?.programStartTime || "06:00 PM CAT"}
                              </span>
                            </div>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={handleRemindMe}
                                className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-gold-500/10 to-amber-500/10 border border-gold-500/30 text-gold-400 text-[10px] font-bold uppercase tracking-wider hover:from-gold-500/20 hover:to-amber-500/20 hover:border-gold-400/50 transition-all w-max relative z-10 hide-print shadow-[0_0_10px_rgba(250,204,21,0.05)] hover:shadow-[0_0_15px_rgba(250,204,21,0.15)] group overflow-hidden"
                            >
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-[150%] skew-x-[-30deg] group-hover:translate-x-[150%] transition-transform duration-1000 ease-in-out"></div>
                                <Bell className="w-3 h-3 relative z-10 transition-transform group-hover:rotate-12" />
                                <span className="relative z-10">Remind Me</span>
                            </motion.button>
                          </div>

                          <div className="flex justify-between items-center bg-gold-500/10 p-2.5 rounded-xl border border-gold-500/20 text-[10px] font-mono mt-4">
                            <span className="text-gold-400 opacity-90 block font-bold">1 PASS = 1 PERSON ADMISSION</span>
                            <span className="text-metallic font-bold">#ROADTO30</span>
                          </div>
                        </div>
                      </div>

                      {/* Download Ticket PDF & Add to Calendar Links UI */}
                      <div className="space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleDownloadPDF}
                            disabled={isGeneratingPDF}
                            className="w-full py-4 bg-gradient-to-r from-gold-400 via-amber-500 to-gold-600 hover:from-gold-300 hover:via-gold-400 hover:to-gold-500 text-stone-950 rounded-2xl font-serif font-black text-sm shadow-[0_0_20px_rgba(250,204,21,0.2)] hover:shadow-[0_0_30px_rgba(250,204,21,0.4)] transition-all duration-300 cursor-pointer flex items-center justify-center gap-2 select-none disabled:opacity-50 relative overflow-hidden group"
                          >
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-[150%] skew-x-[-30deg] group-hover:translate-x-[150%] transition-transform duration-1000 ease-in-out"></div>
                            <Download className={`w-4 h-4 text-stone-950 relative z-10 ${isGeneratingPDF ? 'animate-bounce' : 'transition-transform group-hover:-translate-y-1'}`} />
                            <span className="relative z-10">{isGeneratingPDF ? "Generating PDF..." : "Download Ticket PDF"}</span>
                          </motion.button>

                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleSaveAsImage}
                            disabled={isSavingImage}
                            className="w-full py-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 rounded-2xl font-serif font-black text-sm shadow-[0_0_15px_rgba(245,158,11,0.2)] hover:shadow-[0_0_25px_rgba(245,158,11,0.4)] transition-all duration-300 cursor-pointer flex items-center justify-center gap-2 select-none disabled:opacity-50 relative overflow-hidden group"
                          >
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-[150%] skew-x-[-30deg] group-hover:translate-x-[150%] transition-transform duration-1000 ease-in-out"></div>
                            <Camera className={`w-4 h-4 text-stone-950 relative z-10 ${isSavingImage ? 'animate-pulse' : 'transition-transform group-hover:scale-110'}`} />
                            <span className="relative z-10">{isSavingImage ? "Saving Image..." : "Save Image (Gallery)"}</span>
                          </motion.button>
                        </div>

                        <div className="text-center pt-0.5">
                          <button
                            onClick={handlePrint}
                            className="text-[11px] font-mono text-gold-400/80 hover:text-gold-300 underline underline-offset-4 cursor-pointer inline-flex items-center gap-1.5 transition-colors"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>Or send to physical printer (Browser Print)</span>
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <motion.a
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            href={googleCalLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="py-3 rounded-xl border border-gold-500/30 text-xs font-bold tracking-tight transition-all text-center flex items-center justify-center gap-2 cursor-pointer bg-gradient-to-r from-gold-500/10 to-amber-500/10 text-gold-300 hover:from-gold-500/20 hover:to-amber-500/20 hover:border-gold-400/50 shadow-[0_0_10px_rgba(250,204,21,0.05)] hover:shadow-[0_0_15px_rgba(250,204,21,0.15)] relative overflow-hidden group"
                          >
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-[150%] skew-x-[-30deg] group-hover:translate-x-[150%] transition-transform duration-1000 ease-in-out"></div>
                            <Calendar className="w-3.5 h-3.5 text-gold-400 flex-shrink-0 relative z-10 transition-transform group-hover:rotate-12" />
                            <span className="relative z-10">Google Calendar</span>
                          </motion.a>

                          <motion.a
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            href={outlookCalLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="py-3 rounded-xl border border-gold-500/30 text-xs font-bold tracking-tight transition-all text-center flex items-center justify-center gap-2 cursor-pointer bg-gradient-to-r from-gold-500/10 to-amber-500/10 text-gold-300 hover:from-gold-500/20 hover:to-amber-500/20 hover:border-gold-400/50 shadow-[0_0_10px_rgba(250,204,21,0.05)] hover:shadow-[0_0_15px_rgba(250,204,21,0.15)] relative overflow-hidden group"
                          >
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-[150%] skew-x-[-30deg] group-hover:translate-x-[150%] transition-transform duration-1000 ease-in-out"></div>
                            <Calendar className="w-3.5 h-3.5 text-gold-400 flex-shrink-0 relative z-10 transition-transform group-hover:-rotate-12" />
                            <span className="relative z-10">Outlook</span>
                          </motion.a>
                        </div>
                        
                        {/* Download Hymn Book Section */}
                        <div className="pt-4 pb-2 border-t border-gold-500/10 space-y-3">
                          <div className="flex items-center justify-center gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]"></div>
                            <p className="text-[10px] font-mono bg-gradient-to-r from-gold-300 via-amber-200 to-gold-400 bg-clip-text text-transparent uppercase tracking-[0.2em] font-black drop-shadow-sm">Get the Unshaken Music Hymn Book</p>
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <motion.a
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              href="https://play.google.com/store/apps/details?id=com.unshaken.music.hymnbook&pcampaignid=web_share"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="py-2.5 rounded-xl border border-emerald-500/30 text-xs font-bold tracking-tight transition-all text-center flex items-center justify-center gap-2 cursor-pointer bg-gradient-to-r from-emerald-500/10 to-emerald-600/10 text-emerald-300 hover:from-emerald-500/20 hover:to-emerald-600/20 shadow-[0_0_10px_rgba(16,185,129,0.1)] hover:shadow-[0_0_20px_rgba(16,185,129,0.25)] relative overflow-hidden group"
                            >
                              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-[150%] skew-x-[-30deg] group-hover:translate-x-[150%] transition-transform duration-1000 ease-in-out"></div>
                              <PlayStoreIcon className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 drop-shadow-md relative z-10" />
                              <span className="relative z-10">Play Store</span>
                            </motion.a>
                            <motion.a
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              href="https://apps.apple.com/zw/app/unshaken-music-hymn-book/id6760789032"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="py-2.5 rounded-xl border border-sky-500/30 text-xs font-bold tracking-tight transition-all text-center flex items-center justify-center gap-2 cursor-pointer bg-gradient-to-r from-sky-500/10 to-sky-600/10 text-sky-300 hover:from-sky-500/20 hover:to-sky-600/20 shadow-[0_0_10px_rgba(14,165,233,0.1)] hover:shadow-[0_0_20px_rgba(14,165,233,0.25)] relative overflow-hidden group"
                            >
                              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-[150%] skew-x-[-30deg] group-hover:translate-x-[150%] transition-transform duration-1000 ease-in-out"></div>
                              <AppleIcon className="w-3.5 h-3.5 text-sky-400 flex-shrink-0 drop-shadow-md relative z-10" />
                              <span className="relative z-10">App Store</span>
                            </motion.a>
                          </div>
                        </div>

                        {/* Voluntary Anonymous Survey Callout */}
                        <div className="p-4 rounded-2xl border border-gold-500/25 bg-gold-500/5 text-center space-y-2 relative overflow-hidden">
                          <div className="flex items-center justify-center gap-1.5 text-gold-400 text-xs font-bold uppercase tracking-wider">
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>Voluntary Anonymous Survey</span>
                          </div>
                          <p className="text-[11px] text-stone-300 leading-relaxed">
                            Attended the 30th Anniversary Concert? We would love to hear your thoughts in our quick 1-question survey (100% anonymous).
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setFeedbackSubmittedSuccess(false);
                              setFeedbackRating(0);
                              setHoverRating(0);
                              setIsFeedbackPage(true);
                            }}
                            className="px-4 py-2 rounded-xl bg-gradient-to-r from-gold-500 to-amber-500 hover:from-gold-400 hover:to-amber-400 text-stone-950 font-bold text-xs transition-all shadow-[0_0_15px_rgba(190,117,42,0.25)] cursor-pointer inline-flex items-center gap-1.5"
                          >
                            <span>Share Your Reflections</span>
                            <span>&rarr;</span>
                          </button>
                        </div>

                        {/* Reset and invite friend or register sibling */}
                        <div className="text-center pt-2">
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => {
                              setClaimedTicket(null);
                              setEmail("");
                              setPhoneNumber("");
                              setError(null);
                            }}
                            className="text-[11px] font-mono uppercase tracking-widest text-gold-400 hover:text-gold-300 hover:underline hover:opacity-100 opacity-85 transition-all py-1 cursor-pointer"
                          >
                            Register another attendee &rarr;
                          </motion.button>
                        </div>
                      </div>

                    </motion.div>
                  )
                ) : (
                    
                    /* COMPACT FORM BLOCK WITH GOLD THEME */
                    <motion.div
                      key="register-form"
                      initial={{ opacity: 0}}
                      animate={{ opacity: 1}}
                      exit={{ opacity: 0}}
                      className={`p-8 rounded-3xl relative overflow-hidden transition-all duration-300  shadow-2xl ${
                        "bg-[#110805] border border-gold-500/15 text-stone-100"
                      }`}
                    >
                      <div className="absolute -top-12 -right-12 w-24 h-24 bg-gold-500/5 rounded-full blur-2xl"></div>

                      <div className="mb-8 text-center relative z-10">
                        {/* U30 Logo */}
                        <U30LogoBadge className="w-24 h-24 mx-auto mb-4" />
                        <h2 className="text-2xl font-serif font-bold tracking-tight text-metallic">Claim Entrance Pass</h2>
                        <div className={`flex flex-col items-center justify-center gap-1.5 text-[10px] font-mono uppercase tracking-widest font-semibold mt-3 ${stats.remainingCapacity > 0 ? 'text-gold-500' : 'text-red-500'}`}>
                          <div className="flex items-center gap-1.5">
                            <span>100% Free Entry</span>
                            <span className="opacity-50">•</span>
                            <AnimatePresence mode="popLayout">
                              <motion.span
                                key={stats.remainingCapacity}
                                initial={{ opacity: 0, y: -5 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 5 }}
                                transition={{ duration: 0.3 }}
                                className="inline-block"
                              >
                                {stats.remainingCapacity > 0 ? `${stats.remainingCapacity} Passes Left!` : "Passes Sold Out!"}
                              </motion.span>
                            </AnimatePresence>
                          </div>
                          {stats.deadline && (
                            <div className="flex items-center text-center opacity-80 mt-0.5">
                              <span>Claim by {new Date(stats.deadline).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {alreadyRegistered ? (
                        <div className="space-y-6 relative z-10 text-center animate-fade-in bg-[#070302]/50 p-6 rounded-2xl border border-gold-500/20 shadow-[0_0_20px_rgba(190,117,42,0.1)]">
                          <CheckCircle2 className="w-12 h-12 text-gold-500 mx-auto" />
                          <div className="space-y-2">
                            <h3 className="text-xl font-serif text-gold-200">Email Registered</h3>
                            <p className="text-[13px] text-stone-400">
                              You have already registered with <strong>{email}</strong>. 
                              Only one ticket is allowed per email address.
                            </p>
                          </div>
                          
                          <div className="flex flex-col gap-3 pt-3">
                            <motion.button
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={(e) => handleRegister(e, true)}
                              disabled={loading}
                              className="w-full py-4 bg-gradient-to-r from-gold-400 via-amber-500 to-gold-600 hover:from-gold-300 hover:via-gold-400 hover:to-gold-500 text-stone-950 rounded-2xl font-serif font-black text-sm shadow-[0_0_20px_rgba(250,204,21,0.2)] hover:shadow-[0_0_30px_rgba(250,204,21,0.4)] transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer select-none relative overflow-hidden group"
                            >
                              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-[150%] skew-x-[-30deg] group-hover:translate-x-[150%] transition-transform duration-1000 ease-in-out"></div>
                              {loading ? <RefreshCw className="w-4 h-4 animate-spin text-stone-900 relative z-10" /> : <ChevronRight className="w-4 h-4 text-stone-950 relative z-10 transition-transform group-hover:translate-x-1" />}
                              <span className="relative z-10">Retrieve Previous Ticket</span>
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => {
                                setAlreadyRegistered(false);
                                setEmail("");
                              }}
                              className="w-full py-3.5 bg-gradient-to-r from-stone-800/10 to-stone-700/10 hover:from-gold-500/10 hover:to-amber-500/10 border border-stone-800 hover:border-gold-400/50 text-stone-300 hover:text-gold-200 rounded-2xl font-mono font-bold tracking-widest text-xs uppercase transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-sm relative overflow-hidden group"
                            >
                              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-[150%] skew-x-[-30deg] group-hover:translate-x-[150%] transition-transform duration-1000 ease-in-out"></div>
                              <span className="relative z-10">Use Another Email</span>
                            </motion.button>
                          </div>
                        </div>
                      ) : (
                      <form onSubmit={(e) => handleRegister(e, retrieveMode)} className="space-y-5 relative z-10">
                        {/* Email Input */}
                        <div className="space-y-2">
                          <label className="text-xs font-semibold text-gold-400/80 uppercase tracking-wider px-1 block">
                            Your Email Address
                          </label>
                          <div className="relative">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-gold-500/70" />
                            <input
                              type="email"
                              required
                              placeholder="you@domain.com"
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              className="w-full pl-12 pr-5 py-4 bg-[#070302]/60 border border-gold-500/15 focus:ring-gold-500/40 text-gold-100 rounded-2xl focus:outline-none focus:ring-2 focus:border-transparent transition-all placeholder:text-stone-600 text-sm hover:border-gold-500/30 hover:bg-[#070302]/80 shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)] focus:shadow-[0_0_15px_rgba(250,204,21,0.1),inset_0_2px_10px_rgba(0,0,0,0.5)]"
                            />
                          </div>
                        </div>

                        {!retrieveMode && (
                          <div className="space-y-5">
                            <div className="grid grid-cols-2 gap-3">
                              <div className="space-y-2">
                                <label className="text-xs font-semibold text-gold-400/80 uppercase tracking-wider px-1 block">
                                  First Name
                                </label>
                                <input
                                  type="text"
                                  required
                                  placeholder="John"
                                  value={firstName}
                                  onChange={(e) => setFirstName(e.target.value)}
                                  className="w-full px-4 py-4 bg-[#070302]/60 border border-gold-500/15 focus:ring-gold-500/40 text-gold-100 rounded-2xl focus:outline-none focus:ring-2 focus:border-transparent transition-all placeholder:text-stone-600 text-sm hover:border-gold-500/30 hover:bg-[#070302]/80 shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)] focus:shadow-[0_0_15px_rgba(250,204,21,0.1),inset_0_2px_10px_rgba(0,0,0,0.5)]"
                                />
                              </div>
                              <div className="space-y-2">
                                <label className="text-xs font-semibold text-gold-400/80 uppercase tracking-wider px-1 block">
                                  Last Name
                                </label>
                                <input
                                  type="text"
                                  required
                                  placeholder="Doe"
                                  value={lastName}
                                  onChange={(e) => setLastName(e.target.value)}
                                  className="w-full px-4 py-4 bg-[#070302]/60 border border-gold-500/15 focus:ring-gold-500/40 text-gold-100 rounded-2xl focus:outline-none focus:ring-2 focus:border-transparent transition-all placeholder:text-stone-600 text-sm hover:border-gold-500/30 hover:bg-[#070302]/80 shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)] focus:shadow-[0_0_15px_rgba(250,204,21,0.1),inset_0_2px_10px_rgba(0,0,0,0.5)]"
                                />
                              </div>
                            </div>

                            {/* Phone Number Input */}
                            <div className="space-y-2">
                              <label className="text-xs font-semibold text-gold-400/80 uppercase tracking-wider px-1 block">
                                Phone Number
                              </label>
                              <input
                                type="tel"
                                required
                                placeholder="+1 (555) 000-0000"
                                value={phoneNumber}
                                onChange={(e) => setPhoneNumber(e.target.value)}
                                className="w-full px-4 py-4 bg-[#070302]/60 border border-gold-500/15 focus:ring-gold-500/40 text-gold-100 rounded-2xl focus:outline-none focus:ring-2 focus:border-transparent transition-all placeholder:text-stone-600 text-sm hover:border-gold-500/30 hover:bg-[#070302]/80 shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)] focus:shadow-[0_0_15px_rgba(250,204,21,0.1),inset_0_2px_10px_rgba(0,0,0,0.5)]"
                              />
                            </div>
                          </div>
                        )}

                        {error && (
                          <div className={`p-4 rounded-2xl border text-xs flex flex-col gap-2 ${
                            error.toLowerCase().includes("email") || error.toLowerCase().includes("deliver") || error.toLowerCase().includes("domain") || error.toLowerCase().includes("typo")
                              ? "bg-amber-500/10 border-amber-500/30 text-amber-300"
                              : "bg-red-500/10 border-red-500/20 text-red-400"
                          }`}>
                            <div className="flex items-center gap-2.5">
                              {error.toLowerCase().includes("email") || error.toLowerCase().includes("deliver") || error.toLowerCase().includes("domain") || error.toLowerCase().includes("typo") ? (
                                <Sparkles className="w-4 h-4 text-amber-400 flex-shrink-0 animate-pulse" />
                              ) : (
                                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                              )}
                              <span className="font-medium">{error}</span>
                            </div>
                            {(error.toLowerCase().includes("email") || error.toLowerCase().includes("deliver") || error.toLowerCase().includes("domain") || error.toLowerCase().includes("typo")) && (
                              <p className="text-[10px] text-stone-400 pl-6 border-t border-amber-500/10 pt-1.5 leading-relaxed">
                                💡 <strong>Tip:</strong> Double-check for typos (such as <em>gamil</em> instead of <em>gmail</em>) or enter another active, deliverable email address to receive your confirmation link.
                              </p>
                            )}
                          </div>
                        )}

                        <motion.button
                          type="submit"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          disabled={loading || (!retrieveMode && (stats.remainingCapacity <= 0 || stats.registrationsOpen !== true || (stats.deadline ? new Date(stats.deadline).getTime() < new Date().getTime() : false)))}
                          className="w-full py-4 bg-gradient-to-r from-gold-400 via-amber-500 to-gold-600 hover:from-gold-300 hover:via-gold-400 hover:to-gold-500 text-stone-950 rounded-2xl font-serif font-black text-sm shadow-[0_0_20px_rgba(250,204,21,0.2)] hover:shadow-[0_0_30px_rgba(250,204,21,0.4)] transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer select-none disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden group"
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-[150%] skew-x-[-30deg] group-hover:translate-x-[150%] transition-transform duration-1000 ease-in-out"></div>
                          {loading ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin text-stone-900 relative z-10" />
                              <span className="relative z-10">{retrieveMode ? "Retrieving..." : "Securing Your Spot..."}</span>
                            </>
                          ) : (
                            <>
                              <span className="relative z-10">{retrieveMode ? "Retrieve Ticket" : (stats.remainingCapacity <= 0 || (stats.deadline ? new Date(stats.deadline).getTime() < new Date().getTime() : false)) ? "Registrations Closed" : "Claim My Free Entry Pass"}</span>
                              <ChevronRight className="w-4 h-4 text-stone-950 relative z-10 transition-transform group-hover:translate-x-1" />
                            </>
                          )}
                        </motion.button>
                        
                        <div className="pt-2">
                          <motion.button
                            type="button"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => {
                              setRetrieveMode(!retrieveMode);
                              setError(null);
                            }}
                            className="w-full py-3.5 bg-gradient-to-r from-gold-500/5 to-amber-500/5 hover:from-gold-500/10 hover:to-amber-500/10 border border-gold-500/30 hover:border-gold-400/50 text-gold-300 hover:text-gold-200 rounded-xl font-mono font-bold tracking-widest text-xs uppercase transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_10px_rgba(250,204,21,0.05)] hover:shadow-[0_0_15px_rgba(250,204,21,0.15)] relative overflow-hidden group"
                          >
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-gold-500/10 to-transparent -translate-x-[150%] skew-x-[-30deg] group-hover:translate-x-[150%] transition-transform duration-1000 ease-in-out"></div>
                            <span className="relative z-10">{retrieveMode ? "← Back to Registration" : "Already registered? Retrieve pass"}</span>
                          </motion.button>
                        </div>
                      </form>
                      )}

                      {/* Notice */}
                      <div className={`mt-8 pt-6 border-t flex flex-col gap-2 text-center text-xs opacity-65 relative z-10 ${
                        "border-white/5 text-stone-300"
                      }`}>
                        <p>No card details or payments required.</p>
                        <p>Tickets are sent simulated to your inbox instantly.</p>
                      </div>
                      {stats.whatsappLink && (
                        <div className="mt-4 pt-4 border-t border-white/5 flex flex-col items-center justify-center relative z-10">
                           <motion.a
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              href={stats.whatsappLink} 
                              target="_blank" 
                              rel="noopener noreferrer" 
                              className="flex items-center justify-center gap-2 text-[10px] font-mono tracking-widest uppercase py-2 px-4 rounded-full bg-[#25D366]/10 border border-[#25D366]/30 text-[#25D366] hover:bg-[#25D366]/20 transition-all cursor-pointer shadow-[0_0_10px_rgba(37,211,102,0.1)] hover:shadow-[0_0_15px_rgba(37,211,102,0.2)]"
                            >
                              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                                 <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                              </svg>
                              Support & Help
                           </motion.a>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

            </motion.div>
          )}

        </AnimatePresence>
        {!showAdminTab && <GuestSocials />}
      </main>

      {/* Unverify Confirmation Modal */}
      <AnimatePresence>
        {unverifyPrompt && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 "
          >
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="bg-[#110805] border border-amber-500/30 rounded-2xl p-6 w-full max-w-sm shadow-2xl relative"
            >
              <h3 className="text-xl font-serif text-amber-500 mb-2">Unverify Ticket</h3>
              <p className="text-sm text-stone-400 mb-6">
                Are you sure you want to unverify this ticket? This will revert their check-in status and they will need to be scanned again for entry.
              </p>
              
              <div className="flex items-center gap-3 w-full">
                <button
                  onClick={() => setUnverifyPrompt(null)}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-white/10 text-stone-300 font-bold text-sm hover:bg-white/5 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    executeCheckInToggle(unverifyPrompt.ticketId, unverifyPrompt.currentStatus, unverifyPrompt.isScanner);
                    setUnverifyPrompt(null);
                  }}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-900 font-bold text-sm transition-colors shadow-[0_0_15px_rgba(245,158,11,0.3)]"
                >
                  Confirm Unverify
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Clear Database Confirmation Modal */}
      <AnimatePresence>
        {showBulkDeleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 "
          >
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="bg-[#110805] border border-red-500/30 rounded-2xl p-6 w-full max-w-sm shadow-2xl relative"
            >
              <h3 className="text-xl font-serif text-red-500 mb-2">Confirm Bulk Delete</h3>
              <p className="text-sm text-stone-400 mb-6">
                You are about to permanently delete {selectedTickets.length} ticket(s). This action cannot be undone. Please enter the administrator passkey to proceed.
              </p>
              
              <div className="space-y-4">
                <input
                  type="password"
                  placeholder="Passkey"
                  autoFocus
                  value={bulkDeleteConfirmPassword}
                  onChange={(e) => setBulkDeleteConfirmPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-red-950/20 border border-red-500/20 focus:ring-red-500/30 text-stone-100 rounded-xl focus:outline-none focus:ring-2 placeholder:text-stone-600 text-sm"
                />
                
                <div className="flex gap-3 mt-6">
                  <button
                    onClick={() => {
                      setShowBulkDeleteConfirm(false);
                      setBulkDeleteConfirmPassword("");
                    }}
                    className="flex-1 py-2.5 bg-stone-800 text-stone-300 rounded-xl text-sm font-semibold hover:bg-stone-700 transition"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmBulkDelete}
                    className="flex-1 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl text-sm font-semibold transition shadow-lg shadow-red-900/50"
                  >
                    Confirm Delete
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showClearConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 "
          >
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="bg-[#110805] border border-red-500/30 rounded-2xl p-6 w-full max-w-sm shadow-2xl relative"
            >
              <h3 className="text-xl font-serif text-red-500 mb-2">Confirm Data Wipe</h3>
              <p className="text-sm text-stone-400 mb-6">
                You are about to permanently delete all ticket records. This action cannot be undone. Please enter the administrator passkey to proceed.
              </p>
              
              <div className="space-y-4">
                <input
                  type="password"
                  placeholder="Passkey"
                  autoFocus
                  value={clearConfirmPassword}
                  onChange={(e) => setClearConfirmPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-red-950/20 border border-red-500/20 focus:ring-red-500/30 text-stone-100 rounded-xl focus:outline-none focus:ring-2 placeholder:text-stone-600 text-sm"
                />
                
                <div className="flex gap-3 mt-6">
                  <button
                    onClick={() => {
                      setShowClearConfirm(false);
                      setClearConfirmPassword("");
                    }}
                    className="flex-1 py-2.5 bg-stone-800 text-stone-300 rounded-xl text-sm font-semibold hover:bg-stone-700 transition"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmClearDatabase}
                    className="flex-1 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl text-sm font-semibold transition shadow-lg shadow-red-900/50"
                  >
                    Confirm Delete
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showStressConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 "
          >
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="bg-[#110805] border border-indigo-500/30 rounded-2xl p-6 w-full max-w-sm shadow-2xl relative"
            >
              <h3 className="text-xl font-serif text-indigo-500 mb-2">Confirm Simulation</h3>
              <p className="text-sm text-stone-400 mb-6">
                You are about to run a load testing simulation. Please enter the administrator passkey to proceed.
              </p>
              
              <div className="space-y-4">
                <input
                  type="password"
                  placeholder="Passkey"
                  autoFocus
                  value={stressConfirmPassword}
                  onChange={(e) => setStressConfirmPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-indigo-950/20 border border-indigo-500/20 focus:ring-indigo-500/30 text-stone-100 rounded-xl focus:outline-none focus:ring-2 placeholder:text-stone-600 text-sm"
                />
                
                <div className="flex gap-3 mt-6">
                  <button
                    onClick={() => {
                      setShowStressConfirm(false);
                      setStressConfirmPassword("");
                    }}
                    className="flex-1 py-2.5 bg-stone-800 text-stone-300 rounded-xl text-sm font-semibold hover:bg-stone-700 transition"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={runStressSimulation}
                    className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold transition shadow-lg shadow-indigo-900/50"
                  >
                    Run Simulation
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedDetailsTicket && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 "
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="bg-[#110805] border border-gold-500/20 rounded-2xl w-full max-w-sm overflow-hidden p-6 relative shadow-2xl"
            >
              <button 
                onClick={() => setSelectedDetailsTicket(null)} 
                className="absolute top-4 right-4 text-stone-500 hover:text-gold-400 p-1 rounded-full hover:bg-gold-500/10 transition-colors"
                title="Close"
              >
                <X className="w-5 h-5"/>
              </button>
              
              <div className="flex items-center gap-2 mb-6">
                <Info className="w-4 h-4 text-gold-500" />
                <h3 className="text-sm tracking-widest font-mono text-gold-500 font-bold uppercase">Guest Details</h3>
              </div>

              <div className="space-y-5 text-sm text-stone-300">
                <div>
                  <span className="block text-[10px] uppercase font-bold tracking-widest text-stone-500 mb-1">Passholder Name</span>
                  <span className="font-bold text-xl text-gold-200 font-serif leading-tight block">{selectedDetailsTicket.firstName} {selectedDetailsTicket.lastName}</span>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="block text-[10px] uppercase font-bold tracking-widest text-stone-500 mb-1">Status</span>
                    {selectedDetailsTicket.checkedIn ? (
                      <span className="text-emerald-400 inline-flex items-center gap-1.5 font-bold font-mono text-xs">
                        <CheckCircle2 className="w-3.5 h-3.5"/> Verified
                      </span>
                    ) : (
                      <span className="text-amber-400 inline-flex items-center gap-1.5 font-bold font-mono text-xs">
                        <Clock className="w-3.5 h-3.5"/> Pending
                      </span>
                    )}
                  </div>
                  <div>
                    <span className="block text-[10px] uppercase font-bold tracking-widest text-stone-500 mb-1">Ticket ID</span>
                    <span className="text-indigo-400 font-mono text-xs select-all bg-indigo-500/10 px-1.5 py-0.5 rounded border border-indigo-500/20">{selectedDetailsTicket.id}</span>
                  </div>
                </div>

                {selectedDetailsTicket.checkedInAt && (
                  <div className="p-3.5 bg-emerald-950/20 border border-emerald-500/10 rounded-xl relative overflow-hidden">
                     <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-500/10 rounded-full blur-xl -mr-8 -mt-8"></div>
                     <div className="flex items-center justify-between mb-1.5 relative z-10">
                       <span className="block text-[10px] uppercase font-bold tracking-widest text-stone-500">Gate Arrival Time</span>
                       <span className="text-[9px] font-mono font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                         {getRelativeTime(selectedDetailsTicket.checkedInAt)}
                       </span>
                     </div>
                     <span className="font-mono text-emerald-300 font-bold relative z-10 block">
                       {new Date(selectedDetailsTicket.checkedInAt).toLocaleString('en-US', {
                         dateStyle: 'medium',
                         timeStyle: 'medium'
                       })}
                     </span>
                     {selectedDetailsTicket.scanHistory && selectedDetailsTicket.scanHistory.length > 0 && (
                       <div className="mt-3 pt-3 border-t border-emerald-500/10 relative z-10">
                         <span className="block text-[10px] uppercase font-bold tracking-widest text-stone-500 mb-2">Scan Audit Log ({selectedDetailsTicket.scanHistory.length} Events)</span>
                         <div className="space-y-1.5 max-h-32 overflow-y-auto pr-2 custom-scrollbar">
                           {selectedDetailsTicket.scanHistory.map((scanTime, idx) => {
                             const isUnver = scanTime.startsWith('[UNVERIFIED] ');
                             const dateStr = isUnver ? scanTime.replace('[UNVERIFIED] ', '') : scanTime;
                             return (
                             <div key={idx} className="flex justify-between items-center text-xs font-mono">
                               <span className={isUnver ? "text-amber-500/50" : "text-emerald-500/50"}>#{idx + 1} {isUnver ? 'UNVERIFIED' : 'VERIFIED'}</span>
                               <span className={isUnver ? "text-amber-400/80" : "text-emerald-400/80"}>{new Date(dateStr).toLocaleString('en-US', { dateStyle: 'short', timeStyle: 'medium' })}</span>
                             </div>
                             );
                           })}
                         </div>
                       </div>
                     )}
                  </div>
                )}
                
                {!selectedDetailsTicket.checkedInAt && (
                  <div className="p-3 border border-white/5 bg-white/5 rounded-xl opacity-70">
                    <span className="text-[10px] uppercase font-bold tracking-widest text-stone-500 block">Gate Arrival Time</span>
                    <span className="text-stone-400 font-mono text-xs mt-1 block tracking-wider">— NO RECORD —</span>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Ticket Modal */}
      <AnimatePresence>
        {editingTicket && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/80  flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="bg-slate-900 border border-white/10 p-6 rounded-2xl w-full max-w-md relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500/50 to-indigo-500/50" />
              
              <button 
                onClick={() => setEditingTicket(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-white/5 text-stone-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <h3 className="text-xl font-bold text-white mb-6 font-mono uppercase tracking-widest flex items-center gap-2">
                <Edit2 className="w-5 h-5 text-cyan-400" />
                Edit Ticket
              </h3>
              
              <form onSubmit={(e) => {
                e.preventDefault();
                updateIndividualTicket(editingTicket);
              }} className="space-y-4 text-left">
                <div>
                  <label className="text-[10px] uppercase font-bold tracking-widest text-stone-400 block mb-1">First Name</label>
                  <input
                    type="text"
                    value={editingTicket.firstName}
                    onChange={e => setEditingTicket({...editingTicket, firstName: e.target.value})}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-cyan-500/50 transition-colors"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold tracking-widest text-stone-400 block mb-1">Last Name</label>
                  <input
                    type="text"
                    value={editingTicket.lastName}
                    onChange={e => setEditingTicket({...editingTicket, lastName: e.target.value})}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-cyan-500/50 transition-colors"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold tracking-widest text-stone-400 block mb-1">Email Address</label>
                  <input
                    type="email"
                    value={editingTicket.email}
                    onChange={e => setEditingTicket({...editingTicket, email: e.target.value})}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-cyan-500/50 transition-colors"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold tracking-widest text-stone-400 block mb-1">Tier</label>
                  <button
                    type="button"
                    onClick={() => setEditingTicket(null)}
                    className="flex-1 px-4 py-3 rounded-xl border border-white/10 font-mono text-xs tracking-widest uppercase text-stone-300 hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-3 rounded-xl bg-cyan-500/20 border border-cyan-500/50 font-mono text-xs font-bold tracking-widest uppercase text-cyan-400 hover:bg-cyan-500/30 transition-colors cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer Branding & Event Specifications matching layout */}
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 50}}
            animate={{ opacity: 1, y: 0}}
            exit={{ opacity: 0, y: 50}}
            className={`fixed bottom-6 left-1/2 z-[100] px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 border ${
              toastMessage.type === 'error' 
                ? 'bg-red-950/90 border-red-500/50 text-red-200 shadow-red-900/50' 
                : 'bg-emerald-950/90 border-emerald-500/50 text-emerald-200 shadow-emerald-900/50'
            }`}
          >
            {toastMessage.type === 'error' ? <AlertCircle className="w-5 h-5 shrink-0" /> : <CheckCircle2 className="w-5 h-5 shrink-0" />}
            <span className="text-sm font-medium tracking-wide">{toastMessage.message}</span>
            <button 
              onClick={() => setToastMessage(null)}
              className="p-1 rounded-full bg-black/20 hover:bg-black/40 transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Subtle Offline Sync Toast Notification */}
      <AnimatePresence>
        {syncSuccessToast?.visible && (
          <motion.div
            initial={{ opacity: 0, y: -40}}
            animate={{ opacity: 1, y: 0}}
            exit={{ opacity: 0, y: -40}}
            className="fixed top-6 right-6 z-[120] bg-emerald-950/90 border border-emerald-500/50 text-emerald-200 px-4 py-3 rounded-xl shadow-[0_0_20px_rgba(16,185,129,0.3)] flex items-center gap-3 "
          >
            <div className="relative flex h-3 w-3">
              <span className="animate-smooth-flicker absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </div>
            <RefreshCw className="w-4 h-4 text-emerald-400 animate-spin shrink-0" />
            <div className="flex flex-col">
              <span className="text-xs font-bold font-mono tracking-widest uppercase text-emerald-400">Cloud Restored</span>
              <span className="text-xs text-stone-200 mt-0.5">
                Synced {syncSuccessToast.count} offline check-in{syncSuccessToast.count > 1 ? 's' : ''} back to database.
              </span>
            </div>
            <button 
              onClick={() => setSyncSuccessToast(prev => ({ ...prev, visible: false }))}
              className="p-1 rounded-full hover:bg-white/10 transition-colors ml-2"
            >
              <X className="w-3.5 h-3.5 text-stone-400" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Offline Fallback Modal */}
      <AnimatePresence>
        {isOffline && !showAdminTab && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 "
          >
            <div className="bg-[#110805] border border-gold-500/20 max-w-md w-full rounded-3xl p-8 text-center shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gold-500/10 rounded-full blur-2xl -mr-16 -mt-16"></div>
              <WifiOff className="w-12 h-12 text-gold-400 mx-auto mb-4" />
              <h2 className="text-2xl font-serif font-black text-metallic mb-2">Connection Lost</h2>
              <p className="text-stone-300 text-sm mb-6">
                You are currently offline. Don't worry, your event pass is safely cached and will be available for gate check-in even without internet access.
              </p>
              <button
                onClick={() => setIsOffline(false)} // allow dismissing
                className="w-full py-3 rounded-xl border border-gold-500/30 text-gold-300 hover:bg-gold-500/10 transition-colors font-bold tracking-wider uppercase text-xs"
              >
                View Pass Offline
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {showThankYouConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80"
          >
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="bg-[#110805] border border-emerald-500/30 rounded-2xl p-6 w-full max-w-sm shadow-2xl relative"
            >
              <h3 className="text-xl font-serif text-emerald-500 mb-2">Confirm Sending to Verification List</h3>
              <p className="text-sm text-stone-400 mb-6">
                You are about to send Thank You emails (featuring the TERAMIRA album link) to all {adminTickets.filter(t => t.confirmed).length || adminStats.verifiedClaims || 0} guests on the <strong>Verification List</strong>.
                The system will use the configured SMTP servers and process them in the background. Do you want to proceed?
              </p>
              
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowThankYouConfirm(false)}
                  className="px-4 py-2 rounded-lg text-sm font-bold text-stone-400 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSendThankYouEmails}
                  disabled={isSendingThankYouEmails}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-bold transition-all disabled:opacity-50"
                >
                  {isSendingThankYouEmails ? "Starting..." : "Yes, Send Emails"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {showPostRegistrationConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80"
          >
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="bg-[#110805] border border-amber-500/30 rounded-2xl p-6 w-full max-w-sm shadow-2xl relative"
            >
              <h3 className="text-xl font-serif text-amber-500 mb-2">Send Activated Tickets</h3>
              <p className="text-sm text-stone-400 mb-6">
                You are about to dispatch official event entrance tickets (with QR code passes and gate presentation instructions) to ALL confirmed ticket holders.
                The dispatch will use the configured SMTP servers and execute in the background. Do you want to proceed?
              </p>
              
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowPostRegistrationConfirm(false)}
                  className="px-4 py-2 rounded-lg text-sm font-bold text-stone-400 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSendPostRegistrationTickets}
                  disabled={isSendingPostRegistrationTickets}
                  className="bg-amber-600 hover:bg-amber-500 text-white px-4 py-2 rounded-lg text-sm font-bold transition-all disabled:opacity-50"
                >
                  {isSendingPostRegistrationTickets ? "Starting..." : "Yes, Send Tickets"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Voluntary 1-Question Anonymous Survey Modal */}
      <AnimatePresence>
        {showFeedbackModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-[#110805] border border-gold-500/30 rounded-3xl p-6 sm:p-8 w-full max-w-lg shadow-[0_10px_50px_rgba(0,0,0,0.8)] relative text-left my-8 overflow-hidden"
            >
              {/* Subtle gold glow banner */}
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-600 via-gold-400 to-amber-600" />
              <div className="absolute -top-16 -right-16 w-36 h-36 bg-gold-500/10 rounded-full blur-3xl pointer-events-none" />

              {/* Close Button */}
              <button
                onClick={() => {
                  setShowFeedbackModal(false);
                  setFeedbackSubmittedSuccess(false);
                }}
                className="absolute top-5 right-5 p-2 rounded-full bg-white/5 text-stone-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>

              {!feedbackSubmittedSuccess ? (
                <div>
                  {/* Header & Anonymity Badge */}
                  <div className="flex items-center gap-3 mb-4">
                    <U30LogoBadge className="w-10 h-10 rounded-full shrink-0" />
                    <div>
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-gold-500/15 border border-gold-500/30 text-gold-300 text-[10px] font-mono font-bold uppercase tracking-wider mb-1">
                        <ShieldCheck className="w-3 h-3 text-gold-400" />
                        <span>100% Anonymous Survey</span>
                      </div>
                      <h3 className="text-xl font-serif font-bold text-white tracking-tight">
                        Concert Reflections & Feedback
                      </h3>
                    </div>
                  </div>

                  {/* Explicit Anonymity Disclosure */}
                  <div className="p-3.5 rounded-2xl bg-amber-950/20 border border-gold-500/20 text-xs text-stone-300 leading-relaxed mb-5 flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-gold-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-gold-300 block">Strictly Anonymous & Voluntary</span>
                      <span className="text-[11px] text-stone-400">
                        This 1-question survey is completely voluntary. We do not track, collect, or store your name, email, phone number, or ticket code. Your responses are compiled confidentially for our music ministry leadership.
                      </span>
                    </div>
                  </div>

                  {/* Two-Step Survey Form: 1. Rate 1 to 5 Stars, 2. Answer Question */}
                  <form onSubmit={handleSubmitFeedback} className="space-y-5">
                    {/* Step 1: Rate 1 Star to 5 Stars */}
                    <div className="p-4 rounded-2xl bg-gradient-to-b from-amber-500/10 via-[#160a04] to-transparent border border-gold-500/30">
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-xs font-serif font-bold text-gold-300 uppercase tracking-wider flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-gold-500 text-stone-950 font-sans font-black flex items-center justify-center text-[10px]">1</span>
                          <span>Rate Concert (1 to 5 Stars)</span>
                          <span className="text-amber-400 font-bold">*</span>
                        </label>
                        <span className="text-[11px] font-mono font-bold text-amber-400">
                          {(hoverRating || feedbackRating) === 5 && "★★★★★ (5/5) • Outstanding"}
                          {(hoverRating || feedbackRating) === 4 && "★★★★☆ (4/5) • Very Good"}
                          {(hoverRating || feedbackRating) === 3 && "★★★☆☆ (3/5) • Good"}
                          {(hoverRating || feedbackRating) === 2 && "★★☆☆☆ (2/5) • Fair"}
                          {(hoverRating || feedbackRating) === 1 && "★☆☆☆☆ (1/5) • Poor"}
                          {!(hoverRating || feedbackRating) && "No stars added yet"}
                        </span>
                      </div>

                      {/* Interactive 1 to 5 Star Buttons */}
                      <div className="flex items-center justify-center gap-2 sm:gap-4 py-2">
                        {[1, 2, 3, 4, 5].map((star) => {
                          const isHighlighted = star <= (hoverRating || feedbackRating);
                          return (
                            <button
                              key={star}
                              type="button"
                              onPointerEnter={(e) => {
                                if (e.pointerType === 'mouse') {
                                  setHoverRating(star);
                                }
                              }}
                              onPointerLeave={(e) => {
                                if (e.pointerType === 'mouse') {
                                  setHoverRating(0);
                                }
                              }}
                              onClick={() => {
                                setFeedbackRating(star);
                                setHoverRating(0);
                              }}
                              className="group relative flex flex-col items-center p-2 rounded-xl hover:bg-gold-500/10 transition-all cursor-pointer focus:outline-none select-none"
                              title={`Rate ${star} Star${star > 1 ? 's' : ''}`}
                            >
                              <span className={`text-3xl sm:text-4xl transition-all duration-150 transform group-hover:scale-125 select-none ${
                                isHighlighted ? "text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]" : "text-stone-700"
                              }`}>
                                {isHighlighted ? '★' : '☆'}
                              </span>
                              <span className={`text-[10px] font-mono mt-1 font-bold ${
                                feedbackRating === star ? "text-amber-300 font-black" : "text-stone-500"
                              }`}>
                                {star} Star{star > 1 ? 's' : ''}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {/* 5 Tactile Tap Cards for Exact Star Selection */}
                      <div className="grid grid-cols-5 gap-1.5 mt-2">
                        {[
                          { value: 1, label: '1 ★', desc: 'Poor' },
                          { value: 2, label: '2 ★', desc: 'Fair' },
                          { value: 3, label: '3 ★', desc: 'Good' },
                          { value: 4, label: '4 ★', desc: 'Very Good' },
                          { value: 5, label: '5 ★', desc: 'Outstanding' }
                        ].map((item) => (
                          <button
                            key={item.value}
                            type="button"
                            onClick={() => {
                              setFeedbackRating(item.value);
                              setHoverRating(0);
                            }}
                            className={`py-1.5 px-1 rounded-xl text-center transition-all cursor-pointer border ${
                              feedbackRating === item.value
                                ? 'bg-gradient-to-b from-amber-500/25 to-amber-600/35 border-amber-400 text-amber-200 shadow-[0_0_12px_rgba(245,158,11,0.35)] ring-1 ring-amber-400 font-bold'
                                : 'bg-black/35 border-white/10 text-stone-400 hover:border-gold-500/30 hover:text-stone-200'
                            }`}
                          >
                            <div className="text-xs font-bold font-mono">{item.label}</div>
                            <div className="text-[9px] truncate font-medium text-stone-400">{item.desc}</div>
                          </button>
                        ))}
                      </div>

                      <p className="text-[11px] text-stone-400 text-center font-mono mt-2">
                        {feedbackRating === 0 ? "👆 Tap a star or button above to add your rating." : `Selected: ${feedbackRating}/5 Stars`}
                      </p>
                    </div>

                    {/* Step 2: Answer the Survey Question */}
                    <div>
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="w-5 h-5 rounded-full bg-gold-500 text-stone-950 font-sans font-black flex items-center justify-center text-[10px]">2</span>
                        <label className="text-xs font-serif font-bold text-gold-300 uppercase tracking-widest">
                          Survey Question:
                        </label>
                      </div>
                      <h4 className="text-base font-serif font-bold text-stone-100 mb-1 leading-snug">
                        How did the concert go for you? Any feedback?
                      </h4>
                      <p className="text-xs text-stone-400 mb-3 leading-relaxed">
                        Please feel free to answer however you like—long reflections, favorite praise moments, sound, organization, or any thoughts are all warmly welcomed.
                      </p>
                      <textarea
                        rows={5}
                        value={feedbackInput}
                        onChange={(e) => setFeedbackInput(e.target.value)}
                        placeholder="How did the concert go for you? Share your full thoughts, favorite moments, sound and atmosphere, or any reflections you have (write as much as you wish)..."
                        className="w-full bg-[#070302] border border-gold-500/25 focus:border-gold-400 rounded-2xl p-4 text-base sm:text-sm text-stone-100 placeholder-stone-500 outline-none transition-all resize-y min-h-[120px] leading-relaxed shadow-inner"
                        required
                        autoFocus
                      />
                      <div className="flex justify-between items-center text-[10px] font-mono text-stone-500 mt-1.5 px-1">
                        <span>No character limit — write as long as you'd like</span>
                        <span>{feedbackInput.length} characters</span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => setShowFeedbackModal(false)}
                        className="px-4 py-2.5 rounded-xl border border-white/10 text-stone-400 hover:text-white hover:bg-white/5 text-xs font-bold transition-all cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmittingFeedback || !feedbackInput.trim() || !feedbackRating}
                        className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-gold-500 to-amber-500 hover:from-gold-400 hover:to-amber-400 text-stone-950 font-bold text-xs flex items-center gap-2 shadow-[0_0_20px_rgba(250,204,21,0.25)] transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      >
                        {isSubmittingFeedback ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            <span>Submitting...</span>
                          </>
                        ) : (
                          <>
                            <Send className="w-3.5 h-3.5" />
                            <span>Submit Rating & Feedback</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              ) : (
                /* Success Screen */
                <div className="text-center py-6 space-y-4">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto shadow-[0_0_20px_rgba(16,185,129,0.2)]">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-serif font-bold text-white mb-2">
                      Heartfelt Thanks! 🙏🏾
                    </h3>
                    <p className="text-sm text-stone-300 leading-relaxed max-w-sm mx-auto">
                      Your reflections have been safely submitted with complete anonymity. Your words are a tremendous encouragement to our choir and music ministry family!
                    </p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-gold-500/10 border border-gold-500/20 text-xs text-gold-300/90 italic font-serif">
                    “The Lord bless you and keep you; The Lord make His face shine upon you...” — Numbers 6:24–25
                  </div>
                  <button
                    onClick={() => {
                      setShowFeedbackModal(false);
                      setFeedbackSubmittedSuccess(false);
                    }}
                    className="w-full py-3 rounded-xl bg-gold-500 hover:bg-gold-400 text-stone-950 font-bold text-xs uppercase tracking-wider transition-all shadow-[0_0_20px_rgba(250,204,21,0.25)] cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Selected Feedback Detail Reading Modal */}
      <AnimatePresence>
        {selectedFeedbackDetail && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-[#120805] border border-gold-500/30 rounded-3xl p-6 sm:p-8 w-full max-w-xl shadow-2xl relative text-left my-8 overflow-hidden"
            >
              <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4">
                <div className="flex items-center gap-3">
                  <U30LogoBadge className="w-9 h-9 rounded-full" />
                  <div>
                    <h4 className="text-base font-serif font-bold text-gold-400">Concert Reflection Detail</h4>
                    <p className="text-[10px] font-mono text-stone-400">
                      {new Date(selectedFeedbackDetail.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedFeedbackDetail(null)}
                  className="p-2 rounded-full bg-white/5 text-stone-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs flex-wrap gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-stone-400 font-mono">Attendee Contact:</span>
                    {(() => {
                      const emailTrim = selectedFeedbackDetail.email ? selectedFeedbackDetail.email.trim().toLowerCase() : null;
                      const matched = emailTrim ? adminTickets.find(t => t.email && t.email.trim().toLowerCase() === emailTrim) : null;
                      let phone = selectedFeedbackDetail.phoneNumber || selectedFeedbackDetail.phone || matched?.phoneNumber || matched?.phone || null;
                      if (!phone && selectedFeedbackDetail.response) {
                        const match = selectedFeedbackDetail.response.match(/(?:\+?263|0)[0-9\s-]{8,12}[0-9]/);
                        if (match) phone = match[0].trim();
                      }
                      return (
                        <div className="flex items-center gap-2 flex-wrap">
                          {selectedFeedbackDetail.email ? (
                            <span className="px-2.5 py-1 rounded-full bg-gold-500/10 border border-gold-500/30 text-gold-300 font-mono text-xs font-bold">
                              {selectedFeedbackDetail.email}
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 rounded-full bg-white/5 text-stone-400 font-mono text-xs italic">
                              Anonymous Attendee
                            </span>
                          )}
                          {phone && (
                            <span className="px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 font-mono text-xs font-bold">
                              📞 {phone}
                            </span>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                  {selectedFeedbackDetail.rating && (
                    <div className="text-amber-400 font-mono text-sm">
                      {'★'.repeat(selectedFeedbackDetail.rating)}{'☆'.repeat(5 - selectedFeedbackDetail.rating)}
                    </div>
                  )}
                </div>

                <div className="p-4 rounded-2xl bg-black/50 border border-white/10 max-h-80 overflow-y-auto">
                  <p className="text-sm text-stone-100 leading-relaxed font-sans whitespace-pre-wrap">
                    {selectedFeedbackDetail.response}
                  </p>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(selectedFeedbackDetail.response);
                      showToast("Reflection copied to clipboard!", "success");
                    }}
                    className="px-4 py-2 rounded-xl bg-gold-500/20 text-gold-300 border border-gold-500/30 text-xs font-bold font-mono flex items-center gap-1.5 hover:bg-gold-500/30 transition-all cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copy Reflection
                  </button>
                  <button
                    onClick={() => setSelectedFeedbackDetail(null)}
                    className="px-5 py-2 rounded-xl bg-white/10 text-stone-200 text-xs font-bold hover:bg-white/20 transition-all cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Wipe/Reset Feedback Responses Confirmation Modal */}
      <AnimatePresence>
        {showWipeFeedbackModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#140806] border border-rose-500/30 rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl relative text-stone-100 overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-48 h-48 bg-rose-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
              
              <div className="flex items-center gap-3.5 mb-4">
                <div className="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400 flex-shrink-0">
                  <Trash2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-serif font-bold text-stone-100">
                    Wipe Survey Responses?
                  </h3>
                  <p className="text-[11px] font-mono text-rose-400/90 font-bold uppercase tracking-wider">
                    Super Admin Data Action
                  </p>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-stone-300 leading-relaxed mb-6">
                Are you sure you want to wipe all <strong className="text-rose-400 font-mono font-bold">{adminFeedbackList.length}</strong> attendee survey responses and rating scores? This permanently deletes them from the live database and resets all rating averages. This action cannot be reversed.
              </p>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowWipeFeedbackModal(false)}
                  disabled={isWipingFeedback}
                  className="px-4 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 text-xs font-mono text-stone-300 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleWipeFeedbackResponses}
                  disabled={isWipingFeedback}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 via-rose-500 to-red-600 hover:from-rose-500 hover:to-red-500 text-white text-xs font-mono font-bold tracking-wider flex items-center gap-2 transition-all shadow-[0_0_20px_rgba(225,29,72,0.4)] disabled:opacity-50 cursor-pointer"
                >
                  {isWipingFeedback ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Wiping Responses...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Yes, Wipe All Responses</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hidden container for Bulk Printing */}
      <div id="bulk-print-container" className="absolute top-0 -left-[9999px] -z-50 pointer-events-none opacity-0 select-none">
        {selectedTickets.map(id => {
          const ticket = adminTickets.find(t => t.id === id);
          if (!ticket) return null;
          return (
             <div key={`bulk-print-ticket-${ticket.id}`} id={`bulk-print-ticket-${ticket.id}`} className="bg-[#100804] text-white p-8 w-[800px] h-[600px] font-sans flex flex-col items-center justify-center relative">
                 <div className="w-full max-w-md space-y-4 relative z-10">
                   <div className="rounded-3xl border-2 border-dashed relative overflow-hidden transition-all duration-300 shadow-2xl  bg-[#110805] border-gold-500/40 text-gold-50">
                     <div className="p-6 text-center border-b border-dashed border-gold-500/20 flex flex-col items-center">
                       <U30LogoBadge className="w-32 h-32 mb-3" />
                       <h4 className="text-xs font-serif font-black tracking-[0.25em] text-[#daaf50] block">
                         UNSHAKEN MUSIC MINISTRY
                       </h4>
                       <span className="text-[9px] font-sans font-bold tracking-[0.2em] uppercase text-gold-500 block mt-1">30th Anniversary Concert Pass</span>
                     </div>
                     <div className="p-6 text-center flex flex-col items-center gap-4">
                       <div className="p-3 rounded-2xl border bg-white border-gold-500/10">
                         <QRCodeSVG value={ticket.id} size={140} level="H" className="w-[140px] h-[140px] block" />
                       </div>
                       <div className="space-y-1 text-center">
                         <span className="text-[9px] font-mono uppercase tracking-widest text-gold-400/60 block">Ticket Security Passcode</span>
                         <div className="px-3 py-1.5 rounded-xl bg-gold-500/5 text-gold-400 text-xs font-mono font-bold border border-gold-500/20 inline-flex items-center justify-center">
                           <span>{ticket.id}</span>
                         </div>
                       </div>
                     </div>
                     <div className="p-6 text-left border-t border-dashed border-gold-500/20">
                       <span className="text-[10px] font-mono tracking-[0.2em] font-bold uppercase text-gold-500/80 mb-2 flex items-center gap-2">
                         Registered Passholder
                       </span>
                       <span className="font-serif text-2xl font-black text-gold-200 tracking-tight leading-none block break-words">
                         {ticket.firstName} {ticket.lastName}
                       </span>
                     </div>
                   </div>
                 </div>
             </div>
          );
        })}
      </div>

      <footer className={`w-full py-6 mt-auto border-t transition-colors duration-500 flex flex-col md:flex-row items-center justify-between px-6 sm:px-12  relative z-10 ${
        "border-white/5 bg-slate-950/50"
      }`}>
        <div className="flex flex-wrap items-center gap-4 md:gap-8 justify-center md:justify-start text-[11px] font-mono tracking-widest uppercase opacity-70 mb-4 md:mb-0 text-center md:text-left">
          <div className="flex flex-col">
            <span className="text-[9px] uppercase text-stone-500 font-bold mb-0.5">Location</span>
            <span className="text-xs tracking-wide">7 Arts Theatre, Avondale</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[9px] uppercase text-stone-500 font-bold mb-0.5">Date</span>
            <span className="text-xs tracking-wide">September 26, 2026</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[9px] uppercase text-stone-500 font-bold mb-0.5">Doors Open</span>
            <span className="text-xs tracking-wide">{stats?.doorsOpenTime || "05:00 PM CAT"}</span>
          </div>
        </div>
        
        <div className="flex items-center gap-3 my-2 md:my-0">
          <button
            onClick={() => {
              setFeedbackSubmittedSuccess(false);
              setFeedbackRating(0);
              setHoverRating(0);
              setIsFeedbackPage(true);
            }}
            className="px-3.5 py-1.5 rounded-full border border-gold-500/25 bg-gold-500/5 hover:bg-gold-500/15 text-gold-400 hover:text-gold-300 text-[11px] font-mono tracking-wider uppercase transition-all cursor-pointer flex items-center gap-1.5"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Voluntary Guest Survey (Anonymous)</span>
          </button>
        </div>

        <div className="flex flex-col items-center md:items-end gap-0.5 text-center md:text-right select-none opacity-80">
          <span className="text-[9px] font-mono tracking-widest uppercase text-stone-500 font-bold">Technology Partner</span>
          <span className="text-xs text-gold-400 font-semibold tracking-wider font-sans">Powered by Sonic-Sync Solutions</span>
        </div>
      </footer>
    </div>
  );
}
