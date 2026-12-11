import { Button } from "antd";
import { useEffect, useMemo, useRef, useState } from "react";
import { prettyDate } from "../../../lib/date";
import type { Episode, Profile, Scene, SceneAction } from "../../../types";
import { Score, cancelSpeech, playSfx, speak, unlockAudio } from "./audio";
import "./player.css";
import { CAMERAS, ROLE_STYLE, SETTINGS, guessSetting, moodFor } from "./themes";

type Step =
  | { k: "title" }
  | { k: "cast" }
  | { k: "scene"; i: number }
  | { k: "cliff" }
  | { k: "credits" };

type Actor = { profile: Profile; action: SceneAction; line?: string; role?: string };

const MIN_MS: Record<Step["k"], number> = { title: 3000, cast: 3200, scene: 3000, cliff: 3000, credits: 3500 };
const SLOTS: Record<number, number[]> = {
  1: [50],
  2: [32, 68],
  3: [20, 50, 80],
  4: [14, 38, 62, 86],
  5: [11, 30, 50, 70, 89],
};

export const EpisodePlayer = ({
  episode,
  people,
}: {
  episode: Episode;
  people: Record<string, Profile>;
}) => {
  const scenes = episode.scenes;
  const cast = useMemo(
    () => (episode.episode_cast ?? []).filter((c) => c.profiles),
    [episode.episode_cast],
  );

  const steps = useMemo<Step[]>(
    () => [
      { k: "title" },
      ...(cast.length ? [{ k: "cast" } as Step] : []),
      ...scenes.map((_, i) => ({ k: "scene", i }) as Step),
      ...(episode.cliffhanger ? [{ k: "cliff" } as Step] : []),
      { k: "credits" },
    ],
    [scenes, cast.length, episode.cliffhanger],
  );

  const [idx, setIdx] = useState(-1); // -1 = poster, steps.length = ended
  const [playing, setPlaying] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const [musicOn, setMusicOn] = useState(true);
  const [charIdx, setCharIdx] = useState(0);
  const [durS, setDurS] = useState(8);
  const wrap = useRef<HTMLDivElement>(null);
  const score = useRef(new Score());
  const mood = useMemo(() => moodFor(episode.genre), [episode.genre]);

  const textFor = (s: Step): string => {
    switch (s.k) {
      case "title":
        return `${episode.title ?? "Tonight's episode"}.`;
      case "cast":
        return `Starring ${cast.map((c) => c.profiles.display_name).join(", ")}.`;
      case "scene":
        return scenes[s.i]?.narration ?? "";
      case "cliff":
        return episode.cliffhanger ?? "";
      default:
        return "";
    }
  };

  // Run the current step: play SFX, speak the narration, then advance.
  useEffect(() => {
    if (!playing || idx < 0 || idx >= steps.length) return;
    const step = steps[idx];
    const text = textFor(step);
    const est = Math.max(MIN_MS[step.k], text ? text.split(/\s+/).length * 420 + 1200 : 0);
    setDurS(est / 1000);
    setCharIdx(0);
    if (step.k === "scene") playSfx(scenes[step.i]?.sfx);
    if (step.k === "cliff") playSfx("boom");
    if (step.k === "title") playSfx("tada");

    let alive = true;
    let padT: number | undefined;
    let failT: number | undefined;
    let tick: number | undefined;
    const finish = () => {
      if (!alive) return;
      alive = false;
      window.clearTimeout(failT);
      window.clearInterval(tick);
      padT = window.setTimeout(() => setIdx((i) => i + 1), 700);
    };
    let gotBoundary = false;
    const spoke = voiceOn && !!text && speak(text, {
      onend: finish,
      onboundary: (ci) => { gotBoundary = true; setCharIdx(ci); },
    });
    if (spoke) {
      failT = window.setTimeout(finish, est * 2.2 + 4000); // safety net if `end` never fires
      // Some voices (network ones) never report word timing: estimate caption progress instead.
      window.setTimeout(() => {
        if (!alive || gotBoundary) return;
        const t0 = Date.now();
        tick = window.setInterval(
          () => setCharIdx(Math.min(text.length, ((Date.now() - t0) / (est * 0.85)) * text.length)),
          120,
        );
      }, 1500);
    } else {
      const t0 = Date.now();
      tick = window.setInterval(
        () => setCharIdx(Math.min(text.length, ((Date.now() - t0) / est) * text.length)),
        120,
      );
      failT = window.setTimeout(finish, est);
    }
    return () => {
      alive = false;
      window.clearTimeout(padT);
      window.clearTimeout(failT);
      window.clearInterval(tick);
      cancelSpeech();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, playing, voiceOn]);

  // Ended
  useEffect(() => {
    if (idx >= steps.length && playing) setPlaying(false);
  }, [idx, steps.length, playing]);

  // Music follows play state
  useEffect(() => {
    const s = score.current;
    if (playing && musicOn) s.start(mood.mode, mood.bpm);
    else s.stop();
    return () => s.stop();
  }, [playing, musicOn, mood]);

  const start = (at = 0) => {
    unlockAudio();
    setIdx(at);
    setPlaying(true);
  };
  const toggle = () => {
    if (playing) setPlaying(false);
    else start(idx < 0 || idx >= steps.length ? 0 : idx);
  };
  const fullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void wrap.current?.requestFullscreen();
  };

  const castActors = (): Actor[] =>
    cast.map((c) => ({ profile: c.profiles, action: "enter" as SceneAction, role: c.role }));

  const sceneActors = (scene: Scene, i: number): Actor[] => {
    const fromScene: Actor[] = [];
    for (const c of scene.characters ?? []) {
      const profile = people[c.user_id];
      if (profile) fromScene.push({ profile, action: c.action, line: c.line });
    }
    if (fromScene.length) return fromScene.slice(0, 4);
    // Older episodes had no storyboard: stage a rotating pair from the cast.
    if (!cast.length) return [];
    return [0, 1].map((o) => cast[(i + o) % cast.length]).filter((c, n, a) => a.indexOf(c) === n)
      .map((c) => ({ profile: c.profiles, action: "idle" as SceneAction }));
  };

  const renderStage = () => {
    if (idx < 0) {
      return (
        <div className="card3 title">
          <div>
            <div className="t-small">{prettyDate(episode.episode_date)}</div>
            <div className="t-big">{episode.title}</div>
            {episode.genre && <span className="t-chip">{episode.genre}</span>}
          </div>
          <button className="big-play" onClick={() => start(0)} aria-label="Play episode">
            <span>▶</span>
          </button>
        </div>
      );
    }
    if (idx >= steps.length) {
      return (
        <div className="card3 end">
          <div>
            <div className="t-big" style={{ fontSize: "6cqw" }}>That's a wrap!</div>
            <Button type="primary" onClick={() => start(0)}>↻ Watch again</Button>
          </div>
        </div>
      );
    }
    const step = steps[idx];
    if (step.k === "title") {
      return (
        <div className="card3 title" key="title">
          <div>
            <div className="t-small">{prettyDate(episode.episode_date)}</div>
            <div className="t-big">{episode.title}</div>
            {episode.genre && <span className="t-chip">{episode.genre}</span>}
            {episode.synopsis && <div className="t-syn">{episode.synopsis}</div>}
          </div>
        </div>
      );
    }
    if (step.k === "cliff") {
      return (
        <div className="card3 cliff" key="cliff">
          <div>
            <div className="t-small">Next time on…</div>
            <div className="t-big">TO BE CONTINUED…</div>
            <div className="t-syn" style={{ fontStyle: "italic" }}>{episode.cliffhanger}</div>
          </div>
        </div>
      );
    }
    if (step.k === "credits") {
      return (
        <div className="card3 credits" key="credits">
          <div className="credits-roll">
            <b>{episode.title}</b>
            {cast.map((c) => (
              <div key={`${c.user_id}-${c.role}`}>
                {c.profiles.avatar_emoji} {c.profiles.display_name} — {ROLE_STYLE[c.role].label}
              </div>
            ))}
            <div style={{ marginTop: "2cqw", opacity: 0.7 }}>Made by your friends</div>
          </div>
        </div>
      );
    }

    // cast intro or scene
    const isCast = step.k === "cast";
    const scene = step.k === "scene" ? scenes[step.i] : undefined;
    const setKey = isCast ? "party" : scene?.setting && SETTINGS[scene.setting] ? scene.setting : guessSetting(`${scene?.heading} ${scene?.narration}`);
    const theme = SETTINGS[setKey];
    const actors = isCast ? castActors().slice(0, 5) : sceneActors(scene!, step.k === "scene" ? step.i : 0);
    const slots = SLOTS[Math.max(1, Math.min(5, actors.length))] ?? SLOTS[1];
    const camera = !isCast && scene?.camera && CAMERAS.includes(scene.camera) && scene.camera !== "none"
      ? scene.camera
      : isCast ? "zoom_out" : ["zoom_in", "pan_left", "pan_right"][(step.k === "scene" ? step.i : 0) % 3];
    const text = textFor(step);
    const words = text.split(/(\s+)/);
    let pos = 0;
    return (
      <div key={`${step.k}-${"i" in step ? step.i : 0}`} style={{ position: "absolute", inset: 0 }}>
        <div className={`world cam-${camera}`} style={{ ["--dur" as string]: `${durS}s` }}>
          <div className="sky" style={{ background: theme.sky }} />
          {theme.deco.map((d, n) => (
            <span key={n} className="deco" style={{ left: `${d.x}%`, top: `${d.y}%`, animationDelay: `${n * 0.6}s` }}>{d.e}</span>
          ))}
          <div className="floor" style={{ background: theme.floor }} />
          {(scene?.props ?? []).slice(0, 4).map((p, n) => (
            <span key={n} className="prop" style={{ left: `${[24, 72, 46, 88][n]}%`, top: `${[48, 44, 30, 56][n]}%`, animationDelay: `${0.5 + n * 0.25}s, ${1.2 + n * 0.3}s` }}>{p}</span>
          ))}
          {actors.map((a, n) => (
            <div key={a.profile.id} className={`actor act-${a.action}`} style={{ left: `${slots[n]}%`, animationDelay: `${n * 0.18}s` }}>
              {a.line && <div className="line" style={{ animationDelay: `${1.3 + n * 0.9}s` }}>{a.line}</div>}
              <div className="actor-body">
                <div className="actor-face" style={{ background: a.profile.avatar_color }}>{a.profile.avatar_emoji}</div>
              </div>
              <div className="actor-name">{a.profile.display_name}</div>
              {a.role && <div className="actor-role">{ROLE_STYLE[a.role as keyof typeof ROLE_STYLE]?.label ?? a.role}</div>}
            </div>
          ))}
        </div>
        <div className="lower">{isCast ? "Starring" : scene?.heading}</div>
        <div className="badge-ep">{episode.genre}</div>
        <div className="caption">
          {words.map((w, n) => {
            const start = pos;
            pos += w.length;
            return (
              <span key={n} className={`w${charIdx >= start ? " on" : ""}`}>{w}</span>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="player" ref={wrap}>
      <div className={`stage${playing || idx < 0 ? "" : " paused"}`}>{renderStage()}</div>
      <div className="controls">
        <Button type="primary" onClick={toggle} aria-label={playing ? "Pause" : "Play"}>
          {playing ? "⏸" : "▶"}
        </Button>
        <div className="segs">
          {steps.map((s, n) => (
            <button
              key={n}
              aria-label={`Go to part ${n + 1}`}
              className={`seg${n < idx ? " done" : ""}${n === idx ? " now" : ""}`}
              onClick={() => start(n)}
              title={s.k === "scene" ? scenes[s.i]?.heading : s.k}
            />
          ))}
        </div>
        <Button onClick={() => setVoiceOn((v) => !v)} aria-label="Toggle narrator">{voiceOn ? "Voice on" : "Voice off"}</Button>
        <Button onClick={() => setMusicOn((v) => !v)} aria-label="Toggle music">{musicOn ? "Music on" : "Music off"}</Button>
        <Button onClick={fullscreen} aria-label="Fullscreen">⛶</Button>
      </div>
    </div>
  );
};
