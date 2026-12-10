export type Profile = {
  id: string;
  display_name: string;
  avatar_emoji: string;
  avatar_color: string;
};

export type Group = {
  id: string;
  name: string;
  emoji: string;
  invite_code: string;
  timezone: string;
  episode_hour: number;
  created_by: string;
  created_at: string;
};

export type GroupMember = {
  group_id: string;
  user_id: string;
  role: "owner" | "member";
  nickname: string | null;
  profiles: Profile;
};

export type GroupUpdate = {
  id: string;
  group_id: string;
  author_id: string;
  body: string;
  mood: string | null;
  off_the_record: boolean;
  episode_date: string;
  created_at: string;
  author: Profile | null;
};

export type CastRole =
  | "hero"
  | "villain"
  | "friend"
  | "lover"
  | "sidekick"
  | "wildcard";

export type SceneAction =
  | "enter" | "jump" | "shake" | "spin" | "dance" | "sleep"
  | "angry" | "love" | "scared" | "celebrate" | "idle";

export type SceneCharacter = { user_id: string; action: SceneAction; line?: string };

/** Storyboard shape written by the generator into episodes.scenes (all new fields optional so old episodes still play). */
export type Scene = {
  heading: string;
  narration: string;
  setting?: string;
  characters?: SceneCharacter[];
  props?: string[];
  sfx?: string;
  camera?: string;
};

export type Episode = {
  id: string;
  group_id: string;
  episode_date: string;
  status: "pending" | "ready" | "failed";
  title: string | null;
  genre: string | null;
  synopsis: string | null;
  scenes: Scene[];
  cliffhanger: string | null;
  episode_cast?: {
    user_id: string;
    role: CastRole;
    reason: string | null;
    profiles: Profile;
  }[];
};

export type Reaction = {
  id: string;
  episode_id: string;
  user_id: string;
  kind: "mvp" | "plot_twist" | "laugh" | "fire" | "cry";
};
