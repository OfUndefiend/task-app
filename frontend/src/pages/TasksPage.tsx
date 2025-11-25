import axios from 'axios';
import { Button, Card, Form, Input, Layout, List, Typography, message } from 'antd';
import { useEffect, useState } from 'react';
import { api } from '../api/clients';
import { useAuth } from '../auth/AuthContext';

type Task = {
  id: number;
  title: string;
  description?: string;
  createdAt: string;
  author: { id: number; email: string };
  assignee: { id: number; email: string };
};

type CreateTaskFormValues = {
  title: string;
  description?: string;
};

export const TasksPage = () => {
  const { logout, user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);

  const loadTasks = async () => {
    setLoading(true);
    try {
      const res = await api.get('/tasks');
      setTasks(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadTasks();
  }, []);

  const onCreate = async (values: CreateTaskFormValues) => {
    try {
      await api.post('/tasks', values);
      message.success('Task created!');
      void loadTasks();
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const msg = (error.response?.data as { message?: string })?.message ?? 'Create failed';
        message.error(msg);
      } else {
        message.error('Create failed');
      }
    }
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Layout.Header style={{ display: 'flex', justifyContent: 'space-between', color: '#fff' }}>
        <div>Task App</div>
        <div>
          {user?.email} <Button onClick={logout}>Logout</Button>
        </div>
      </Layout.Header>

      <Layout.Content style={{ padding: 24, display: 'grid', gap: 16 }}>
        <Card>
          <Typography.Title level={4}>Create task</Typography.Title>
          <Form layout="vertical" onFinish={onCreate}>
            <Form.Item name="title" label="Title" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
            <Form.Item name="description" label="Description">
              <Input.TextArea rows={3} />
            </Form.Item>
            <Button type="primary" htmlType="submit">
              Create
            </Button>
          </Form>
        </Card>

        <Card>
          <Typography.Title level={4}>Tasks</Typography.Title>
          <List
            loading={loading}
            dataSource={tasks}
            renderItem={(t: Task) => (
              <List.Item>
                <List.Item.Meta
                  title={t.title}
                  description={
                    <>
                      <div>{t.description}</div>
                      <div style={{ fontSize: 12, opacity: 0.7 }}>
                        Author: {t.author.email} • Assignee: {t.assignee.email}
                      </div>
                    </>
                  }
                />
              </List.Item>
            )}
          />
        </Card>
      </Layout.Content>
    </Layout>
  );
};
