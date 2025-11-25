import axios from 'axios';
import { Button, Card, Form, Input, Typography, message } from 'antd';
import { useAuth } from '../auth/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

type RegisterFormValues = {
  email: string;
  password: string;
};

export const RegisterPage = () => {
  const { register } = useAuth();
  const nav = useNavigate();

  const onFinish = async (values: RegisterFormValues) => {
    try {
      await register(values.email, values.password);
      message.success('Registered!');
      nav('/tasks');
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const msg = (error.response?.data as { message?: string })?.message ?? 'Register failed';
        message.error(msg);
      } else {
        message.error('Register failed');
      }
    }
  };

  return (
    <div style={{ display: 'grid', placeItems: 'center', height: '100vh' }}>
      <Card style={{ width: 420 }}>
        <Typography.Title level={3}>Register</Typography.Title>
        <Form layout="vertical" onFinish={onFinish}>
          <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="password" label="Password" rules={[{ required: true, min: 6 }]}>
            <Input.Password />
          </Form.Item>
          <Button htmlType="submit" type="primary" block>
            Create account
          </Button>
        </Form>
        <div style={{ marginTop: 12 }}>
          Already have an account? <Link to="/login">Login</Link>
        </div>
      </Card>
    </div>
  );
};
