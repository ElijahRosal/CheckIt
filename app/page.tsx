"use client";

import { ChangeEvent, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { isSupabaseConfigured, supabase, supabaseStorageBucket } from "../lib/supabase";

type Vote = "ai" | "real";
type ImageItem = {
  id: string;
  title: string;
  creator: string;
  src: string;
  ai: number;
  real: number;
  createdAt: string;
  voted?: Vote;
};

const localImagesKey = "checkit-images-v3";
const sessionKey = "checkit-session";

const seed: ImageItem[] = [
  { id: "00000000-0000-0000-0000-000000000001", title: "Aurora over the quiet pines", creator: "Maya Chen", src: "https://images.unsplash.com/photo-1483347756197-71ef80e95f73?auto=format&fit=crop&w=1200&q=85", ai: 6, real: 3, createdAt: "2h ago" },
  { id: "00000000-0000-0000-0000-000000000002", title: "Sunday studio light", creator: "Jordan Bell", src: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1200&q=85", ai: 2, real: 8, createdAt: "5h ago" },
  { id: "00000000-0000-0000-0000-000000000003", title: "The last blue hour", creator: "Theo Martins", src: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=85", ai: 5, real: 4, createdAt: "1d ago" },
  { id: "00000000-0000-0000-0000-000000000004", title: "Saturday market", creator: "Sam Rivera", src: "https://images.unsplash.com/photo-1488459716781-31db52582fe9?auto=format&fit=crop&w=1200&q=85", ai: 1, real: 9, createdAt: "1d ago" },
  { id: "00000000-0000-0000-0000-000000000005", title: "Heat on the horizon", creator: "Priya Shah", src: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=1200&q=85", ai: 7, real: 3, createdAt: "2d ago" },
  { id: "00000000-0000-0000-0000-000000000006", title: "A light left on", creator: "Elliot Park", src: "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=1200&q=85", ai: 2, real: 9, createdAt: "2d ago" },
  { id: "00000000-0000-0000-0000-000000000007", title: "Notes from the greenhouse", creator: "Nora Williams", src: "https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=1200&q=85", ai: 4, real: 6, createdAt: "3d ago" },
  { id: "00000000-0000-0000-0000-000000000008", title: "Night drive, route 9", creator: "Alex Moreno", src: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1200&q=85", ai: 8, real: 2, createdAt: "4d ago" },
  { id: "00000000-0000-0000-0000-000000000009", title: "Small worlds at low tide", creator: "Casey Lee", src: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1200&q=85", ai: 2, real: 10, createdAt: "5d ago" },
  { id: "00000000-0000-0000-0000-000000000010", title: "The red room", creator: "Ari Brooks", src: "https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=1200&q=85", ai: 6, real: 4, createdAt: "6d ago" },
  { id: "00000000-0000-0000-0000-000000000011", title: "Rain on the window", creator: "Jamie Flores", src: "https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=1200&q=85", ai: 3, real: 5, createdAt: "7d ago" },
  { id: "00000000-0000-0000-0000-000000000012", title: "Sunday archive", creator: "Morgan Ellis", src: "https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=1200&q=85", ai: 5, real: 3, createdAt: "8d ago" },
  { id: "00000000-0000-0000-0000-000000000013", title: "The open road", creator: "Riley Kim", src: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=85", ai: 2, real: 6, createdAt: "9d ago" },
  { id: "00000000-0000-0000-0000-000000000014", title: "Blue room study", creator: "Taylor Reed", src: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=85", ai: 4, real: 4, createdAt: "10d ago" },
  { id: "00000000-0000-0000-0000-000000000015", title: "Paper lanterns", creator: "Quinn Patel", src: "https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=1200&q=85", ai: 6, real: 2, createdAt: "12d ago" }
];

function Icon({ name }: { name: "spark" | "arrow" | "upload" | "grid" | "info" | "check" }) {
  const paths = {
    spark: <><path d="m12 3 1.5 5.5L19 10l-5.5 1.5L12 17l-1.5-5.5L5 10l5.5-1.5L12 3Z"/><path d="m19 16 .7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7L19 16Z"/></>,
    arrow: <><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></>,
    upload: <><path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M5 20h14"/></>,
    grid: <><rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/></>,
    info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/></>,
    check: <><circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16 9"/></>
  };
  return <svg viewBox="0 0 24 24" aria-hidden="true">{paths[name]}</svg>;
}

function PercentBar({ item }: { item: ImageItem }) {
  const total = item.ai + item.real;
  const aiPct = Math.round((item.ai / total) * 100);
  return <div className="bar-wrap"><div className="bar"><span className="bar-ai" style={{ width: `${aiPct}%` }} /><span className="bar-real" /></div><div className="bar-labels"><span><i className="dot ai-dot" />AI-generated <b>{aiPct}%</b></span><span><i className="dot real-dot" />Real <b>{100 - aiPct}%</b></span></div></div>;
}

function formatCreatedAt(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const hours = Math.max(1, Math.floor((Date.now() - date.getTime()) / (60 * 60 * 1000)));
  return hours < 24 ? `${hours}h ago` : `${Math.floor(hours / 24)}d ago`;
}

export default function Home() {
  const [images, setImages] = useState<ImageItem[]>(() => isSupabaseConfigured ? [] : seed);
  const [activeId, setActiveId] = useState(() => isSupabaseConfigured ? "" : seed[0].id);
  const [notice, setNotice] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const pathname = usePathname();
  const router = useRouter();
  const view = pathname === "/library" ? "library" : "judge";
  const active = images.find((item) => item.id === activeId) ?? images[0];

  useEffect(() => {
    const requestedImage = new URLSearchParams(window.location.search).get("image");
    if (requestedImage) setActiveId(requestedImage);

    if (!isSupabaseConfigured || !supabase) {
      const saved = window.localStorage.getItem(localImagesKey);
      if (saved) setImages(JSON.parse(saved));
      return;
    }
    const client = supabase;

    const loadRemoteImages = async () => {
      let { data, error } = await client.from("images").select("*").order("created_at", { ascending: false });
      if (error) {
        setNotice(`Could not load shared images: ${error.message}`);
        return;
      }

      // Add only missing demo rows. Existing community vote totals are never
      // overwritten when new demo images are added.
      const existingIds = new Set((data ?? []).map((item) => item.id));
      const seedRows = seed.map((item, index) => ({
          id: item.id,
          title: item.title,
          creator: item.creator,
          image_url: item.src,
          ai_votes: item.ai,
          real_votes: item.real,
          created_at: new Date(Date.now() - (index + 1) * 24 * 60 * 60 * 1000).toISOString()
        }));
      const missingSeedRows = seedRows.filter((item) => !existingIds.has(item.id));
      if (missingSeedRows.length) {
        const { error: seedError } = await client.from("images").insert(missingSeedRows);
        if (seedError) {
          setNotice(`Could not add demo images: ${seedError.message}`);
          return;
        }
        ({ data, error } = await client.from("images").select("*").order("created_at", { ascending: false }));
        if (error) {
          setNotice(`Could not reload shared images: ${error.message}`);
          return;
        }
      }

      const sessionId = window.localStorage.getItem(sessionKey);
      const { data: judgements, error: judgementLoadError } = sessionId
        ? await client.from("judgements").select("image_id, vote").eq("session_id", sessionId)
        : { data: [], error: null };
      if (judgementLoadError) {
        setNotice(`Could not load your judgements: ${judgementLoadError.message}`);
        return;
      }
      const voted = new Map((judgements ?? []).map((item) => [item.image_id, item.vote as Vote]));
      const remoteImages: ImageItem[] = (data ?? []).map((item) => ({
        id: item.id,
        title: item.title,
        creator: item.creator,
        src: item.image_url,
        ai: item.ai_votes,
        real: item.real_votes,
        createdAt: formatCreatedAt(item.created_at),
        voted: voted.get(item.id)
      }));
      setImages(remoteImages);
      setActiveId((current) => current || remoteImages[0]?.id || "");
    };
    void loadRemoteImages();
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) window.localStorage.setItem(localImagesKey, JSON.stringify(images));
  }, [images]);

  const totalJudgements = useMemo(() => images.reduce((sum, item) => sum + item.ai + item.real, 0), [images]);
  const vote = async (choice: Vote) => {
    if (!active || active.voted) return;
    if (isSupabaseConfigured && supabase) {
      const sessionId = window.localStorage.getItem(sessionKey) ?? crypto.randomUUID();
      window.localStorage.setItem(sessionKey, sessionId);
      const { error: judgementError } = await supabase.from("judgements").insert({ image_id: active.id, session_id: sessionId, vote: choice });
      if (judgementError) {
        setNotice(judgementError.code === "23505" ? "You have already judged this image." : `Could not save your judgement: ${judgementError.message}`);
        return;
      }
      const column = choice === "ai" ? "ai_votes" : "real_votes";
      const { error: countError } = await supabase.from("images").update({ [column]: active[choice] + 1 }).eq("id", active.id);
      if (countError) {
        setNotice(`Your judgement was saved, but the total could not update: ${countError.message}`);
        return;
      }
    }
    setImages((current) => current.map((item) => item.id === active.id ? { ...item, [choice]: item[choice] + 1, voted: choice } : item));
    setNotice("Thanks — your judgement has been added to the community signal.");
  };

  const goToNextImage = () => {
    if (!active) return;
    const next = images[(images.findIndex((item) => item.id === active.id) + 1) % images.length];
    setActiveId(next.id);
    setNotice("");
  };

  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      void (async () => {
        const id = crypto.randomUUID();
        const title = file.name.replace(/\.[^/.]+$/, "");
        if (isSupabaseConfigured && supabase) {
          const path = `${id}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;
          const { error: uploadError } = await supabase.storage.from(supabaseStorageBucket).upload(path, file, { contentType: file.type, upsert: false });
          if (uploadError) {
            setNotice(`Upload failed: ${uploadError.message}`);
            return;
          }
          const { data: urlData } = supabase.storage.from(supabaseStorageBucket).getPublicUrl(path);
          const { error: insertError } = await supabase.from("images").insert({ id, title, creator: "Anonymous", image_url: urlData.publicUrl });
          if (insertError) {
            await supabase.storage.from(supabaseStorageBucket).remove([path]);
            setNotice(`Image record failed: ${insertError.message}`);
            return;
          }
          const next: ImageItem = { id, title, creator: "Anonymous", src: urlData.publicUrl, ai: 0, real: 0, createdAt: "just now" };
          setImages((current) => [next, ...current]);
          setActiveId(next.id);
          router.push(`/?image=${encodeURIComponent(next.id)}`);
          setNotice("Image uploaded. Ask the community what they think.");
          return;
        }
        const next: ImageItem = { id, title, creator: "You", src: String(reader.result), ai: 0, real: 0, createdAt: "just now" };
        setImages((current) => [next, ...current]);
        setActiveId(next.id);
          router.push(`/?image=${encodeURIComponent(next.id)}`);
        setNotice("Image uploaded. Ask the community what they think.");
      })();
    };
    reader.readAsDataURL(file);
  };

  return <main>
    <header className="topbar"><div className="brand"><span className="brand-mark"><Icon name="spark" /></span><span>check<span className="brand-dot">.</span>it</span></div><nav><button className={view === "judge" ? "nav-active" : ""} onClick={() => router.push("/")}>Judge images</button><button className={view === "library" ? "nav-active" : ""} onClick={() => router.push("/library")}><Icon name="grid" />Library</button></nav><button className="upload-btn" onClick={() => fileRef.current?.click()}><Icon name="upload" />Upload an image</button><input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={upload} /></header>

    {view === "judge" && <>
      <section className="hero"><div className="hero-copy"><p className="eyebrow"><Icon name="spark" /> HUMAN SIGNAL, NOT A BLACK BOX</p><h1>Can you tell<br /><em>what&apos;s real?</em></h1><p className="hero-text">The internet is filling up with images. Help build a clearer picture, one human judgement at a time.</p><button className="primary-btn" onClick={() => document.getElementById("judge-card")?.scrollIntoView({ behavior: "smooth" })}>Start judging <Icon name="arrow" /></button></div><div className="hero-orbit"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="orbit-center"><Icon name="spark" /></div><span className="orbit-tag tag-one">human perspective</span><span className="orbit-tag tag-two">community signal</span></div></section>

      <div className="stats"><div><strong>{images.length}</strong><span>images in the library</span></div><div><strong>{totalJudgements}</strong><span>judgements made</span></div><div><strong>100%</strong><span>human powered</span></div><p><Icon name="info" /> Consensus is based on community votes, not automated detection.</p></div>
    </>}

    {notice && <div className="notice"><Icon name="check" />{notice}<button onClick={() => setNotice("")}>×</button></div>}

    {view === "judge" && active ? <section className="judge-section" id="judge-card"><div className="section-heading"><div><p className="eyebrow">THE JUDGEMENT DESK</p><h2>What&apos;s your read?</h2></div><span className="counter">{images.findIndex((item) => item.id === active.id) + 1} <i>/</i> {images.length}</span></div><div className="judge-layout"><div className="image-card"><img src={active.src} alt={active.title} /><div className="image-meta"><div><span className="image-number">IMAGE {String(images.findIndex((item) => item.id === active.id) + 1).padStart(2, "0")}</span><h3>{active.title}</h3><p>submitted by {active.creator} · {active.createdAt}</p></div><button className="more">•••</button></div></div><aside className="vote-panel"><p className="vote-kicker">MAKE YOUR CALL</p><h3>Does this image feel<br />AI-generated?</h3><p className="vote-help">Trust your instinct. You&apos;ll see the community consensus after you vote.</p><div className="vote-buttons"><button className={`vote-card ai ${active.voted === "ai" ? "selected" : ""}`} onClick={() => vote("ai")} disabled={!!active.voted}><span>✦</span><div><b>AI-generated</b><small>Something feels synthetic</small></div><i>→</i></button><button className={`vote-card real ${active.voted === "real" ? "selected" : ""}`} onClick={() => vote("real")} disabled={!!active.voted}><span>◒</span><div><b>Looks real</b><small>Feels captured, not created</small></div><i>→</i></button></div>{active.voted && <div className="consensus"><div className="consensus-head"><span>COMMUNITY CONSENSUS</span><b>{active.ai + active.real} votes</b></div><PercentBar item={active} /></div>}{active.voted ? <button className="primary-btn" onClick={goToNextImage}>Next image <Icon name="arrow" /></button> : <button className="skip" onClick={goToNextImage}>Skip for now <Icon name="arrow" /></button>}</aside></div></section> : view === "judge" ? <div className="empty"><h2>Your library is empty</h2><p>Upload an image to start the first judgement.</p></div> : null}

    {view === "library" && <section className="library-section"><div className="section-heading"><div><p className="eyebrow">THE COMMUNITY LIBRARY</p><h2>Signals in the wild.</h2></div><button className="secondary-btn" onClick={() => fileRef.current?.click()}><Icon name="upload" /> Add image</button></div><div className="library-grid">{images.map((item) => <button className="library-card" key={item.id} onClick={() => { setActiveId(item.id); router.push(`/?image=${encodeURIComponent(item.id)}`); }}><img src={item.src} alt={item.title} /><div className="library-card-body"><div><span>{item.createdAt}</span><h3>{item.title}</h3></div>{item.voted ? <PercentBar item={item} /> : <span className="library-locked">Judge to reveal</span>}</div></button>)}</div></section>}

    <footer><div className="brand"><span className="brand-mark"><Icon name="spark" /></span><span>check<span className="brand-dot">.</span>it</span></div><p>Built for better questions about the images we see.</p><span>© 2026 CHECKIT</span></footer>
  </main>;
}
