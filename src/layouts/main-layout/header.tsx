import { Button, Typography, Modal, Avatar, Tag, Input, Select, DatePicker } from "antd";
import {
  LogoutOutlined,
  ReloadOutlined,
  ExperimentOutlined,
  ExclamationCircleOutlined,
  UserOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { useDebounce } from "../../hooks/use-debounce";
import { useUrlParams } from "../../hooks/use-url-params";
import type { Dayjs } from "dayjs";
import dayjs from "dayjs";

const { Title, Text } = Typography;
const { confirm } = Modal;

const statusOptions = [
  { value: "", label: "All statuses" },
  { value: "Assembly", label: "Assembly" },
  { value: "Quality Check", label: "Quality Check" },
  { value: "Packaging", label: "Packaging" },
  { value: "Shipping", label: "Shipping" },
];

export const Header = () => {
  const navigate = useNavigate();
  const { getParam, setMultipleParams } = useUrlParams();

  const role = localStorage.getItem("role") || "worker";
  const username = localStorage.getItem("username") || "User";
  const assignedStatus = "Assembly";

  const [searchText, setSearchText] = useState(getParam("search"));
  const [statusFilter, setStatusFilter] = useState(getParam("status"));
  const [dateFilter, setDateFilter] = useState<Dayjs | null>(
    getParam("date") ? dayjs(getParam("date")) : null
  );

  const debouncedSearch = useDebounce(searchText, 300);

  useEffect(() => {
    setMultipleParams({
      search: debouncedSearch,
      status: statusFilter,
      date: dateFilter ? dateFilter.format("YYYY-MM-DD") : "",
    });
  }, [debouncedSearch, statusFilter, dateFilter, setMultipleParams]);

  const handleLogout = () => {
    confirm({
      title: "Confirm Logout",
      icon: <ExclamationCircleOutlined />,
      content: "Are you sure you want to logout?",
      okText: "Logout",
      okType: "danger",
      cancelText: "Cancel",
      onOk() {
        localStorage.removeItem("role");
        localStorage.removeItem("username");
        navigate("/login");
      },
    });
  };

  const handleRefresh = () => {
    window.location.reload();
  };

  return (
    <header className="min-h-16 bg-white border-b border-gray-200 px-4 md:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-gray-900 rounded-lg flex items-center justify-center flex-shrink-0">
          <ExperimentOutlined className="text-white text-lg" />
        </div>
        <div>
          <Title level={5} className="!mb-0 !text-base">
            Factory Status
          </Title>
          <Text type="secondary" className="text-xs">
            {role === "worker" ? "Worker" : "Supervisor"}{role === "worker" ? ` - ${assignedStatus}` : ""}
          </Text>
        </div>
      </div>

      {role === "supervisor" && (
        <div className="flex flex-wrap items-center gap-3 order-last w-full lg:order-none lg:w-auto">
          <Input
            placeholder="Search..."
            prefix={<SearchOutlined className="text-gray-400" />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="w-full sm:w-48 lg:w-56"
            size="large"
            allowClear
          />
          <Select
            value={statusFilter}
            onChange={setStatusFilter}
            options={statusOptions}
            placeholder="All statuses"
            className="w-full sm:w-40"
            size="large"
          />
          <DatePicker
            value={dateFilter}
            onChange={setDateFilter}
            placeholder="Select date"
            className="w-full sm:w-40"
            size="large"
          />
        </div>
      )}

      <div className="flex items-center gap-3 md:gap-4">
        <div className="flex items-center gap-2 md:gap-3">
          <Avatar
            icon={<UserOutlined />}
            className="bg-gray-200 text-gray-600"
            size="large"
          />
          <div className="hidden sm:block">
            <Text className="block text-sm font-medium">{username}</Text>
            <Tag color={role === "supervisor" ? "blue" : "default"} className="m-0">
              {role === "worker" ? "Factory Worker" : "Supervisor"}
            </Tag>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            icon={<ReloadOutlined />}
            onClick={handleRefresh}
            size="large"
            className="touch-manipulation"
          >
            <span className="hidden sm:inline">Refresh</span>
          </Button>
          <Button
            type="primary"
            danger
            icon={<LogoutOutlined />}
            onClick={handleLogout}
            size="large"
            className="touch-manipulation"
          >
            <span className="hidden sm:inline">Logout</span>
          </Button>
        </div>
      </div>
    </header>
  );
};
