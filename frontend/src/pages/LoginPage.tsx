import axios from 'axios';
import { Button, Card, Form, Input, Typography, message } from 'antd';
import { useAuth } from '../auth/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

type LoginFormValues = {
  email: string;
  password: string;
};

export const LoginPage = () => {
  const { login } = useAuth();
  const nav = useNavigate();

  const onFinish = async (values: LoginFormValues) => {
    try {
      await login(values.email, values.password);
      message.success('Logged in!');
      nav('/tasks');
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const msg = (error.response?.data as { message?: string })?.message ?? 'Login failed';
        message.error(msg);
      } else {
        message.error('Login failed');
      }
    }
  };

  return (
    <div style={{ display: 'grid', placeItems: 'center', height: '100vh' }}>
      <Card style={{ width: 420 }}>
        <Typography.Title level={3}>Login</Typography.Title>
        <Form layout="vertical" onFinish={onFinish}>
          <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="password" label="Password" rules={[{ required: true, min: 6 }]}>
            <Input.Password />
          </Form.Item>
          <Button htmlType="submit" type="primary" block>
            Sign in
          </Button>
        </Form>
        <div style={{ marginTop: 12 }}>
          No account? <Link to="/register">Register</Link>
        </div>
      </Card>
    </div>
  );
};
