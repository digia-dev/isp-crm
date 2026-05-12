
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuthStore } from '../store/auth.store';
import { Layout as AntLayout, Menu, Button, Space, Avatar, Dropdown } from 'antd';
import type { MenuProps } from 'antd';
import {
  DashboardOutlined,
  TeamOutlined,
  LogoutOutlined,
  UserOutlined,
  SettingOutlined,
  MenuUnfoldOutlined,
  MenuFoldOutlined,
  ApartmentOutlined,
  FileDoneOutlined,
  AimOutlined,
  BarChartOutlined,
} from '@ant-design/icons';
import { useState } from 'react';
import { NotificationDrawer } from './NotificationDrawer';

const { Header, Sider, Content } = AntLayout;

export const Layout = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: <Link to="/dashboard">Dashboard</Link>,
    },
    {
      key: '/pipeline',
      icon: <ApartmentOutlined />,
      label: <Link to="/pipeline">Sales Pipeline</Link>,
    },
    {
      key: '/approvals',
      icon: <FileDoneOutlined />,
      label: <Link to="/approvals">Approvals</Link>,
    },
    {
      key: '/campaigns',
      icon: <AimOutlined />,
      label: <Link to="/campaigns">Marketing Campaigns</Link>,
    },
    {
      key: '/customers',
      icon: <TeamOutlined />,
      label: <Link to="/customers">Customers</Link>,
    },
    {
      key: '/reports',
      icon: <BarChartOutlined />,
      label: <Link to="/reports">Reports & Analytics</Link>,
    },
    {
      key: '/settings/sla',
      icon: <SettingOutlined />,
      label: <Link to="/settings/sla">SLA Rules Config</Link>,
    },
    {
      key: '/settings/notifications',
      icon: <SettingOutlined />,
      label: <Link to="/settings/notifications">Notification Prefs</Link>,
    },
  ];

  const userMenuItems: MenuProps = {
    items: [
      {
        key: 'profile',
        label: 'My Profile',
        icon: <UserOutlined />,
      },
      {
        key: 'settings',
        label: 'Settings',
        icon: <SettingOutlined />,
      },
      {
        type: 'divider',
      },
      {
        key: 'logout',
        label: 'Logout',
        icon: <LogoutOutlined />,
        danger: true,
        onClick: handleLogout,
      },
    ],
  };

  return (
    <AntLayout style={{ minHeight: '100-screen' }} className="min-h-screen">
      <Sider trigger={null} collapsible collapsed={collapsed} theme="light" className="border-r">
        <div className="p-4 flex items-center justify-center">
          <div className="font-bold text-xl text-blue-600">
            {collapsed ? 'CRM' : 'ISP-CRM'}
          </div>
        </div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          className="border-none"
        />
      </Sider>
      <AntLayout>
        <Header className="bg-white px-4 flex justify-between items-center shadow-sm z-10">
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            className="text-lg"
          />
          <Space size="large" align="center">
            <NotificationDrawer />
            <Dropdown menu={userMenuItems} placement="bottomRight">
              <Space className="cursor-pointer hover:bg-gray-50 px-2 py-1 rounded transition-colors">
                <Avatar icon={<UserOutlined />} />
                <span className="font-medium">{user?.full_name || 'User'}</span>
              </Space>
            </Dropdown>
          </Space>
        </Header>
        <Content className="m-6 p-0 min-h-[280px]">
          <Outlet />
        </Content>
      </AntLayout>
    </AntLayout>
  );
};
