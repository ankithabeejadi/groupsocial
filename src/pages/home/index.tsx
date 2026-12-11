import { useList, useNavigation } from "@refinedev/core";
import { App, Button, Card, Col, Empty, Form, Input, Modal, Row, Space, Typography } from "antd";
import { useState } from "react";
import { localTimezone } from "../../lib/date";
import { supabaseClient } from "../../providers/supabase-client";
import type { Group } from "../../types";

const { Title, Text } = Typography;
const CARD_COLORS = ["#ffc9a3", "#D9DEFF", "#FFFFFF", "#d8ecf5"];

export const HomePage = () => {
  const { message } = App.useApp();
  const { show } = useNavigation();
  const { query, result } = useList<Group>({
    resource: "groups",
    sorters: [{ field: "created_at", order: "desc" }],
  });

  const [createOpen, setCreateOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState("");

  const onCreate = async (values: { name: string; emoji?: string }) => {
    setBusy(true);
    const { data, error } = await supabaseClient.rpc("create_group", {
      p_name: values.name,
      p_emoji: values.emoji || "🎬",
      p_timezone: localTimezone(),
    });
    setBusy(false);
    if (error) return void message.error(error.message);
    setCreateOpen(false);
    show("groups", (data as Group).id);
  };

  const onJoin = async () => {
    if (!code.trim()) return;
    setBusy(true);
    const { data, error } = await supabaseClient.rpc("join_group", {
      p_code: code,
    });
    setBusy(false);
    if (error) return void message.error(error.message);
    setCode("");
    show("groups", data as string);
  };

  return (
    <Space direction="vertical" size="large" style={{ width: "100%" }}>
      <div className="hero">
        <Title level={2}>🎬 Your shows</Title>
        <Text style={{ fontSize: 16, fontWeight: 600 }}>
          Every group is a show. Every day is an episode.
        </Text>
      </div>

      <Space wrap>
        <Button type="primary" size="large" onClick={() => setCreateOpen(true)}>
          ✨ Start a new group
        </Button>
        <Space.Compact>
          <Input
            size="large"
            placeholder="Invite code"
            value={code}
            maxLength={6}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            onPressEnter={onJoin}
            style={{ width: 160, letterSpacing: 2 }}
          />
          <Button size="large" loading={busy} onClick={onJoin}>
            Join
          </Button>
        </Space.Compact>
      </Space>

      {result.data.length === 0 && !query.isLoading ? (
        <Empty description="No groups yet. Start one or join with an invite code!" />
      ) : (
        <Row gutter={[16, 16]}>
          {result.data.map((g, i) => (
            <Col xs={24} sm={12} lg={8} key={g.id}>
              <Card
                hoverable
                className="show-card"
                loading={query.isLoading}
                onClick={() => show("groups", g.id)}
                style={{
                  background: CARD_COLORS[i % CARD_COLORS.length],
                  color: "#2a3558",
                }}
              >
                <div className="big-emoji">{g.emoji}</div>
                <Title level={4} style={{ margin: "10px 0 0", color: "#2a3558" }}>
                  {g.name}
                </Title>
                <Text style={{ color: "#2a3558", opacity: 0.75 }}>
                  New episode every day at {g.episode_hour}:00
                </Text>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      <Modal
        title="Start a new group"
        open={createOpen}
        onCancel={() => setCreateOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form layout="vertical" onFinish={onCreate} initialValues={{ emoji: "🎬" }}>
          <Form.Item name="name" label="Group name" rules={[{ required: true, max: 50 }]}>
            <Input placeholder="The Chaos Crew" />
          </Form.Item>
          <Form.Item name="emoji" label="Emoji">
            <Input maxLength={4} style={{ width: 100 }} />
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={busy} block>
            Create group
          </Button>
        </Form>
      </Modal>
    </Space>
  );
};
