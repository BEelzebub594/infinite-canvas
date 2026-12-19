"use client";

import { CopyOutlined, DeleteOutlined, PlusOutlined, ReloadOutlined } from "@ant-design/icons";
import { App, Button, Card, Flex, Form, Input, InputNumber, Space, Table, Tag, Typography } from "antd";
import dayjs from "dayjs";
import { useCallback, useEffect, useState } from "react";

import { createAdminInviteCodes, deleteAdminInviteCode, fetchAdminInviteCodes, type AdminInviteCode } from "@/services/api/admin";
import { useUserStore } from "@/stores/use-user-store";

export default function AdminInviteCodesPage() {
    const { message, modal } = App.useApp();
    const token = useUserStore((state) => state.token);
    const [codes, setCodes] = useState<AdminInviteCode[]>([]);
    const [loading, setLoading] = useState(false);
    const [creating, setCreating] = useState(false);
    const [form] = Form.useForm<{ count: number; note?: string }>();

    const load = useCallback(async () => {
        if (!token) return;
        setLoading(true);
        try {
            const data = await fetchAdminInviteCodes(token);
            setCodes(data.items || []);
        } catch (error) {
            message.error(error instanceof Error ? error.message : "读取邀请码失败");
        } finally {
            setLoading(false);
        }
    }, [message, token]);

    useEffect(() => {
        void load();
    }, [load]);

    const create = async () => {
        if (!token) return;
        const values = await form.validateFields();
        setCreating(true);
        try {
            const created = await createAdminInviteCodes(token, { count: Number(values.count) || 1, note: (values.note || "").trim() });
            message.success(`已生成 ${created.length} 个邀请码`);
            form.setFieldValue("note", "");
            await load();
        } catch (error) {
            message.error(error instanceof Error ? error.message : "生成失败");
        } finally {
            setCreating(false);
        }
    };

    const remove = (item: AdminInviteCode) => {
        modal.confirm({
            title: "删除邀请码",
            content: `确定删除邀请码 ${item.code} 吗？`,
            okText: "删除",
            okButtonProps: { danger: true },
            cancelText: "取消",
            onOk: async () => {
                if (!token) return;
                try {
                    await deleteAdminInviteCode(token, item.id);
                    message.success("邀请码已删除");
                    await load();
                } catch (error) {
                    message.error(error instanceof Error ? error.message : "删除失败");
                }
            },
        });
    };

    const copy = async (code: string) => {
        try {
            await navigator.clipboard.writeText(code);
            message.success("已复制邀请码");
        } catch {
            message.error("复制失败，请手动选择复制");
        }
    };

    const columns = [
        {
            title: "邀请码",
            dataIndex: "code",
            width: 210,
            render: (_: unknown, item: AdminInviteCode) => (
                <Space size={4}>
                    <Typography.Text strong style={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" }}>
                        {item.code}
                    </Typography.Text>
                    <Button type="text" size="small" icon={<CopyOutlined />} title="复制" onClick={() => void copy(item.code)} />
                </Space>
            ),
        },
        {
            title: "备注",
            dataIndex: "note",
            render: (_: unknown, item: AdminInviteCode) => <Typography.Text type="secondary">{item.note || "-"}</Typography.Text>,
        },
        {
            title: "状态",
            dataIndex: "usedBy",
            width: 100,
            render: (_: unknown, item: AdminInviteCode) => (item.usedBy ? <Tag>已使用</Tag> : <Tag color="green">未使用</Tag>),
        },
        {
            title: "使用者",
            dataIndex: "usedBy",
            width: 140,
            render: (_: unknown, item: AdminInviteCode) => item.usedBy || "-",
        },
        {
            title: "使用时间",
            dataIndex: "usedAt",
            width: 180,
            render: (_: unknown, item: AdminInviteCode) => (item.usedAt ? dayjs(item.usedAt).format("YYYY-MM-DD HH:mm:ss") : "-"),
        },
        {
            title: "创建时间",
            dataIndex: "createdAt",
            width: 180,
            render: (_: unknown, item: AdminInviteCode) => (item.createdAt ? dayjs(item.createdAt).format("YYYY-MM-DD HH:mm:ss") : "-"),
        },
        {
            title: "操作",
            key: "actions",
            width: 80,
            render: (_: unknown, item: AdminInviteCode) => (
                <Button danger type="text" size="small" icon={<DeleteOutlined />} onClick={() => remove(item)} />
            ),
        },
    ];

    const unused = codes.filter((item) => !item.usedBy).length;

    return (
        <main style={{ padding: 24 }}>
            <Flex vertical gap={16}>
                <Card variant="borderless">
                    <div>
                        <Typography.Title level={5} style={{ margin: 0 }}>邀请码</Typography.Title>
                        <Typography.Text type="secondary">
                            开启后新用户注册必须填写邀请码，每个邀请码只能使用一次。开关位于「系统设置 → 权限与登录 → 注册需要邀请码」。
                        </Typography.Text>
                    </div>
                    <Form form={form} layout="inline" initialValues={{ count: 1, note: "" }} style={{ marginTop: 16 }}>
                        <Form.Item name="count" label="生成数量" rules={[{ required: true, message: "请输入数量" }]}>
                            <InputNumber min={1} max={100} precision={0} style={{ width: 100 }} />
                        </Form.Item>
                        <Form.Item name="note" label="备注">
                            <Input allowClear placeholder="可选，例如：给某某同事" style={{ width: 240 }} />
                        </Form.Item>
                        <Form.Item>
                            <Button type="primary" icon={<PlusOutlined />} loading={creating} onClick={() => void create()}>
                                生成邀请码
                            </Button>
                        </Form.Item>
                    </Form>
                </Card>
                <Card variant="borderless">
                    <Flex justify="space-between" align="center" style={{ marginBottom: 12 }}>
                        <Space>
                            <Typography.Text strong>邀请码列表</Typography.Text>
                            <Tag>{codes.length} 个</Tag>
                            <Tag color="green">未使用 {unused}</Tag>
                        </Space>
                        <Button icon={<ReloadOutlined />} onClick={() => void load()} loading={loading}>刷新</Button>
                    </Flex>
                    <Table<AdminInviteCode>
                        rowKey="id"
                        loading={loading}
                        dataSource={codes}
                        columns={columns}
                        pagination={false}
                        size="middle"
                        scroll={{ x: 980 }}
                    />
                </Card>
            </Flex>
        </main>
    );
}
