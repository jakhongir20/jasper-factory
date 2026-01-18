import { Button, Menu } from "antd";
import { DashboardOutlined, MenuFoldOutlined, MenuUnfoldOutlined, } from "@ant-design/icons";
import { useLocation, useNavigate } from "react-router-dom";

interface SidebarProps {
  collapsed: boolean;
  onCollapse: (collapsed: boolean) => void;
}

export const Sidebar = ({collapsed, onCollapse}: SidebarProps) => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    {
      key: "/dashboard",
      icon: <DashboardOutlined style={{color: 'white'}}/>,
      label: <span className={'text-white'}>Dashboard</span>,
    },
  ];

  return (
    <div className="h-full bg-white border-r border-gray-200 flex flex-col">
      <div className="h-14 flex items-center justify-end px-4 border-b border-gray-100">
        <Button
          type="text"
          icon={collapsed ? <MenuUnfoldOutlined/> : <MenuFoldOutlined/>}
          onClick={() => onCollapse(!collapsed)}
          className="text-gray-500 hover:text-gray-700 hover:bg-gray-100"
        />
      </div>
      <Menu
        mode="inline"
        selectedKeys={[location.pathname]}
        items={menuItems}
        onClick={({key}) => navigate(key)}
        className="flex-1 border-none pt-2 "
        inlineCollapsed={collapsed}
        style={{background: "transparent"}}
      />
    </div>
  );
};
