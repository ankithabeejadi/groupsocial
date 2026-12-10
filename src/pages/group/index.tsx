import {
  useCreate,
  useGetIdentity,
  useList,
  useNavigation,
  useOne,
  useParsed,
} from "@refinedev/core";
import { App, Button, Card, Empty, Input, Space, Switch, Tag, Typography } from "antd";
import { useState } from "react";
import { PersonAvatar } from "../../components";
import { prettyDate, todayIn } from "../../lib/date";
import { supabaseClient } from "../../providers/supabase-client";
import type { Episode, Group, GroupMember, GroupUpdate } from "../../types";

const { Title, Text, Paragraph } = Typography;
const MOODS = ["😄", "😎", "🥲", "😡", "🤯", "😴", "🥰"];

export const GroupPage = () => {
  const { id } = useParsed();
  const { message } = App.useApp();
  const { show } = useNavigation();
  const { data: me } = useGetIdentity<{ id: string }>();

  const { result: group } = useOne<Group>({ resource: "groups", id });
  const today = group ? todayIn(group.timezone) : undefined;

  const { result: members } = useList<GroupMember>({
    resource: "group_members",
    filters: [{ field: "group_id", operator: "eq", value: id }],
    meta: { select: "*, profiles(id, display_name, avatar_emoji, avatar_color)" },
    queryOptions: { enabled: !!id },
  });

  const { result: updates } = useList<GroupUpdate>({
    resource: "updates",
    filters: [
      { field: "group_id", operator: "eq", value: id },
      { field: "episode_date", operator: "eq", value: today },
    ],
    sorters: [{ field: "created_at", order: "desc" }],
    meta: {
      select: "*, author:profiles!updates_author_id_fkey(id, display_name, avatar_emoji, avatar_color)",
    },
    liveMode: "auto",
    queryOptions: { enabled: !!id && !!today },
  });

  const { result: episodes } = useList<Episode>({
    resource: "episodes",
    filters: [
      { field: "group_id", operator: "eq", value: id },
      { field: "status", operator: "eq", value: "ready" },
    ],
    sorters: [{ field: "episode_date", order: "desc" }],
    liveMode: "auto",
    queryOptions: { enabled: !!id },
  });

  const { mutate: post, mutation } = useCreate();
  const isPending = mutation.isPending;
  const [body, setBody] = useState("");
  const [mood, setMood] = useState<string | null>(null);
  const [offRecord, setOffRecord] = useState(false);

  const submit = () => {
    if (!body.trim()) return;
    post(
      {
        resource: "updates",
        values: { group_id: id, body: body.trim(), mood, off_the_record: offRecord },
        successNotification: false,
      },
      {
        onSuccess: () => {
          setBody("");
          setMood(null);
          setOffRecord(false);
        },
        onError: (e) => void message.error(e.message),
      },
    );
  };

  const [generating, setGenerating] = useState(false);
  const isOwner = members.data.some((m) => m.user_id === me?.id && m.role === "owner");

  const generate = async (force = false) => {
    setGenerating(true);
    const { data, error } = await supabaseClient.functions.invoke("generate-episode", {
      body: { group_id: id, force },
    });
    setGenerating(false);
    if (error) {
      let msg = error.message;
      try {
        const b = await (error as { context?: Response }).context?.json();
        if (b?.error) msg = b.error;
      } catch {
        /* keep generic message */
      }
      return void message.error(msg);
    }
    show("episodes", (data as { episode_id: string }).episode_id);
  };

  if (!group) return null;

  return (
    <Space direction="vertical" size="large" style={{ width: "100%", maxWidth: 760 }}>
      <div className="hero">
        <Title level={2}>
          {group.emoji} {group.name}
        </Title>
        <Space wrap style={{ marginTop: 10 }}>
          {members.data.map((m) => (
            <PersonAvatar key={m.user_id} profile={m.profiles} />
          ))}
          <Text style={{ fontWeight: 600 }}>
            Invite friends with code{" "}
            <Text strong copyable style={{ letterSpacing: 2 }}>
              {group.invite_code}
            </Text>
          </Text>
        </Space>
      </div>

      <Card title="What happened? 👀">
        <Input.TextArea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Spilled coffee on my boss, ran into my ex, finally finished the book…"
          rows={3}
          maxLength={1000}
          showCount
        />
        <Space style={{ marginTop: 12 }} wrap>
          {MOODS.map((m) => (
            <Button
              key={m}
              className="mood-btn"
              shape="circle"
              type={mood === m ? "primary" : "default"}
              onClick={() => setMood(mood === m ? null : m)}
            >
              {m}
            </Button>
          ))}
          <Switch checked={offRecord} onChange={setOffRecord} />
          <Text type="secondary">Off the record (keep out of the episode)</Text>
          <Button type="primary" loading={isPending} onClick={submit}>
            Post
          </Button>
        </Space>
      </Card>

      <div>
        <Space style={{ width: "100%", justifyContent: "space-between" }} wrap>
          <Title level={4} style={{ margin: 0 }}>
            Today · {today && prettyDate(today)}
          </Title>
          <Space>
            <Button
              type="primary"
              loading={generating}
              disabled={updates.data.length === 0}
              onClick={() => generate(false)}
            >
              🎬 Generate today's episode
            </Button>
            {isOwner && (
              <Button loading={generating} onClick={() => generate(true)}>
                🔁 Regenerate
              </Button>
            )}
          </Space>
        </Space>
        <div style={{ height: 12 }} />
        {updates.data.length === 0 ? (
          <Empty description="Nothing yet. Be the first to make the plot happen." />
        ) : (
          <Space direction="vertical" style={{ width: "100%" }}>
            {updates.data.map((u) => (
              <Card key={u.id} size="small" className="post">
                <div className="post-head">
                  <PersonAvatar profile={u.author} />
                  <div>
                    <div className="name">
                      {u.author?.display_name}
                      {u.author_id === me?.id && " (you)"}
                    </div>
                    <div className="meta">
                      {new Date(u.created_at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
                      {u.off_the_record && " · off the record"}
                    </div>
                  </div>
                  {u.mood && <span className="mood-pill">{u.mood}</span>}
                </div>
                <div className="post-body">{u.body}</div>
              </Card>
            ))}
          </Space>
        )}
      </div>

      <div>
        <Title level={4}>📺 Past episodes</Title>
        {episodes.data.length === 0 ? (
          <Empty description="Your first episode drops after the first day of updates." />
        ) : (
          <Space direction="vertical" style={{ width: "100%" }}>
            {episodes.data.map((ep) => (
              <Card
                key={ep.id}
                hoverable
                size="small"
                className="mini-poster"
                onClick={() => show("episodes", ep.id)}
              >
                <Text style={{ opacity: 0.85 }}>{prettyDate(ep.episode_date)}</Text>
                <Title level={4} style={{ margin: "2px 0 8px" }}>
                  {ep.title}
                </Title>
                {ep.genre && <Tag color="rgba(255,255,255,0.9)" style={{ color: "#003B30" }}>{ep.genre}</Tag>}
              </Card>
            ))}
          </Space>
        )}
      </div>
    </Space>
  );
};
