import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Input, Card, Typography, message } from "antd";
import { ExperimentOutlined } from "@ant-design/icons";
import { useAuthorizeAuthorizePost } from "@/shared/lib/api/generated/user/authorization/authorization";
import { setCookie } from "@/shared/lib/services";

const { Title, Text } = Typography;

export const LoginPage = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const loginMutation = useAuthorizeAuthorizePost({
    mutation: {
      onSuccess: (data) => {
        // Store tokens
        setCookie("__token", data.access_token, { maxAge: 24 * 60 * 60 });
        setCookie("__refresh_token", data.refresh_token, {
          maxAge: 7 * 24 * 60 * 60,
        });
        localStorage.setItem("__token", data.access_token);
        localStorage.setItem("__refresh_token", data.refresh_token);

        // Store user info
        const user = data.user;
        localStorage.setItem("__user", JSON.stringify(user));
        localStorage.setItem("username", user.name);

        // Store supervisor flag
        const isSupervisor = user.is_factory_supervisor || false;
        setCookie("__is_factory_supervisor", String(isSupervisor), {
          maxAge: 24 * 60 * 60,
        });
        localStorage.setItem("__is_factory_supervisor", String(isSupervisor));

        // Determine role
        let role = "worker";
        if (user.is_root || user.is_admin) {
          role = "admin";
        } else if (user.is_factory_supervisor) {
          role = "supervisor";
        } else if (user.is_factory_worker) {
          role = "worker";
        }
        localStorage.setItem("role", role);

        message.success("Muvaffaqiyatli tizimga kirdingiz!");
        navigate("/dashboard");
      },
      onError: (error) => {
        const errorMessage =
          error.response?.data?.detail?.[0] ||
          error.message ||
          "Login xatosi yuz berdi";
        message.error(
          typeof errorMessage === "string"
            ? errorMessage
            : "Login xatosi yuz berdi"
        );
      },
    },
  });

  const handleLogin = () => {
    if (!username.trim() || !password.trim()) {
      message.warning("Username va parolni kiriting");
      return;
    }

    loginMutation.mutate({
      data: {
        username: username.trim(),
        password: password.trim(),
        scope: "factory-status",
      },
    });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleLogin();
    }
  };

  return (
    <Card className="w-full max-w-md shadow-lg rounded-2xl">
      <div className="flex flex-col items-center mb-6">
        <div className="w-16 h-16 bg-gray-900 rounded-2xl flex items-center justify-center mb-4">
          <ExperimentOutlined className="text-white text-3xl" />
        </div>
        <Title level={4} className="!mb-1">
          Factory Status System
        </Title>
        <Text type="secondary">Tizimga kirish</Text>
      </div>

      <div className="mb-4">
        <Text className="block mb-2">Username</Text>
        <Input
          placeholder="Usernameingizni kiriting"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          onKeyPress={handleKeyPress}
          size="large"
          disabled={loginMutation.isPending}
        />
      </div>

      <div className="mb-6">
        <Text className="block mb-2">Parol</Text>
        <Input.Password
          placeholder="Parolingizni kiriting"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyPress={handleKeyPress}
          size="large"
          disabled={loginMutation.isPending}
        />
      </div>

      <Button
        type="primary"
        block
        size="large"
        onClick={handleLogin}
        loading={loginMutation.isPending}
        className="h-12 rounded-xl bg-gray-900 hover:bg-gray-800"
      >
        Kirish
      </Button>
    </Card>
  );
};
