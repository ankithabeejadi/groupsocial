import {
  useCreate,
  useDelete,
  useGetIdentity,
  useList,
  useOne,
  useParsed,
} from "@refinedev/core";
import { Button, Card, Collapse, Space, Tag, Typography } from "antd";
import { useMemo } from "react";
import { PersonAvatar } from "../../components";
import { prettyDate } from "../../lib/date";
import type { Episode, GroupMember, Profile, Reaction } from "../../types";
import { EpisodePlayer } from "./player/EpisodePlayer";
import { ROLE_STYLE } from "./player/themes";

const { Title, Text, Paragraph } = Typography;

const REACTIONS: { kind: Reaction["kind"]; emoji: string; label: string }[] = [
  { kind: "laugh", emoji: "😂", label: "Funny" },
  { kind: "fire", emoji: "🔥", label: "Fire" },
  { kind: "cry", emoji: "😭", label: "Crying" },
  { kind: "plot_twist", emoji: "🌀", label: "Plot twist" },
  { kind: "mvp", emoji: "🏆", label: "MVP" },
];

export const EpisodePage = () => {
  const { id } = useParsed();
  const { data: me } = useGetIdentity<{ id: string }>();

  const { result: ep } = useOne<Episode>({
    resource: "episodes",
    id,
    meta: {
      select:
        "*, episode_cast(user_id, role, reason, profiles(id, display_name, avatar_emoji, avatar_color))",
    },
  });

  const { result: members } = useList<GroupMember>({
    resource: "group_members",
    filters: [{ field: "group_id", operator: "eq", value: ep?.group_id }],
    meta: { select: "*, profiles(id, display_name, avatar_emoji, avatar_color)" },
    queryOptions: { enabled: !!ep?.group_id },
  });

  const people = useMemo(() => {
    const map: Record<string, Profile> = {};
    for (const m of members.data) if (m.profiles) map[m.user_id] = m.profiles;
    for (const c of ep?.episode_cast ?? []) if (c.profiles) map[c.user_id] = c.profiles;
    return map;
  }, [members.data, ep?.episode_cast]);

  const { result: reactions } = useList<Reaction>({
    resource: "reactions",
    filters: [{ field: "episode_id", operator: "eq", value: id }],
    liveMode: "auto",
    queryOptions: { enabled: !!id },
  });

  const { mutate: add } = useCreate();
  const { mutate: remove } = useDelete();

  const toggle = (kind: Reaction["kind"]) => {
    const mine = reactions.data.find((r) => r.kind === kind && r.user_id === me?.id);
    if (mine) {
      remove({ resource: "reactions", id: mine.id, successNotification: false });
    } else {
      add({
        resource: "reactions",
        values: { episode_id: id, user_id: me?.id, kind },
        successNotification: false,
      });
    }
  };

  if (!ep) return null;

  return (
    <Space direction="vertical" size="large" style={{ width: "100%", maxWidth: 980 }}>
      <div>
        <Text style={{ textTransform: "uppercase", letterSpacing: 2, fontWeight: 800, color: "var(--muted)" }}>
          {prettyDate(ep.episode_date)}
        </Text>
        <Title level={1} style={{ margin: "4px 0 8px", fontSize: "clamp(28px, 5vw, 44px)" }}>
          {ep.title}
        </Title>
        {ep.genre && <Tag color="#ffc9a3" style={{ color: "#2a3558", fontSize: 14 }}>{ep.genre}</Tag>}
        <Paragraph style={{ marginTop: 12, fontSize: 16, color: "var(--muted)", marginBottom: 0 }}>
          {ep.synopsis}
        </Paragraph>
      </div>

      <EpisodePlayer episode={ep} people={people} />

      <Space wrap>
        {REACTIONS.map(({ kind, emoji, label }) => {
          const count = reactions.data.filter((r) => r.kind === kind).length;
          const mine = reactions.data.some((r) => r.kind === kind && r.user_id === me?.id);
          return (
            <Button
              key={kind}
              aria-label={label}
              type={mine ? "primary" : "default"}
              style={{ fontSize: 18 }}
              onClick={() => toggle(kind)}
            >
              {emoji} {count > 0 && count}
            </Button>
          );
        })}
      </Space>

      <Card title="🎭 Cast">
        <Space direction="vertical" style={{ width: "100%" }} size="middle">
          {ep.episode_cast?.map((c) => (
            <Space key={`${c.user_id}-${c.role}`} align="start">
              <PersonAvatar profile={c.profiles} size={46} />
              <div>
                <Text strong>{c.profiles.display_name}</Text>{" "}
                <Tag color={ROLE_STYLE[c.role].color}>{ROLE_STYLE[c.role].label}</Tag>
                <div>
                  <Text type="secondary">{c.reason}</Text>
                </div>
              </div>
            </Space>
          ))}
        </Space>
      </Card>

      <Collapse
        ghost
        items={[
          {
            key: "script",
            label: <Text strong>📜 Read the script</Text>,
            children: (
              <Space direction="vertical" style={{ width: "100%" }}>
                {ep.scenes.map((s, i) => (
                  <Card key={i} size="small" title={`${i + 1}. ${s.heading}`}>
                    <Paragraph style={{ margin: 0 }}>{s.narration}</Paragraph>
                  </Card>
                ))}
                {ep.cliffhanger && (
                  <Text italic>To be continued… {ep.cliffhanger}</Text>
                )}
              </Space>
            ),
          },
        ]}
      />
    </Space>
  );
};
