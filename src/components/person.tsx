import { Avatar } from "antd";
import type { Profile } from "../types";

export const PersonAvatar = ({
  profile,
  size = 36,
}: {
  profile?: Profile | null;
  size?: number;
}) => (
  <Avatar
    size={size}
    style={{
      backgroundColor: profile?.avatar_color ?? "#d9d9d9",
      fontSize: size * 0.55,
    }}
  >
    {profile?.avatar_emoji ?? "🙂"}
  </Avatar>
);
