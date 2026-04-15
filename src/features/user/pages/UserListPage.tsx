import { useState, useEffect, useCallback } from 'react'
import { Table, Button, Tag, Space, Input, Select, message, Modal, Form, Checkbox, Drawer } from 'antd'
import { RefreshCw, Link2, Unlink } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { RegionSelect } from '@/shared/components/RegionSelect'
import { listUsers, upsertUserRole, bindUserRegion, unbindUserRegion, listUserRegionBindings } from '@/services/api/admin'
import { ROLE_LABELS, ROLE_COLORS } from '@/shared/utils/constants'
import type { UserInfo, UserRegionBinding, Role } from '@/shared/types/platform'
import dayjs from 'dayjs'

export default function UserListPage() {
  const [users, setUsers] = useState<UserInfo[]>([])
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState<string>()
  const [roleModalOpen, setRoleModalOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<UserInfo | null>(null)
  const [bindDrawerOpen, setBindDrawerOpen] = useState(false)
  const [bindings, setBindings] = useState<UserRegionBinding[]>([])
  const [roleForm] = Form.useForm()

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await listUsers({ search, role_filter: roleFilter as Role, pagination: { page, page_size: 20 } })
      setUsers(res.users || [])
      setTotal(res.pagination?.total_count || 0)
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [page, search, roleFilter])

  useEffect(() => { load() }, [load])

  const handleRoleEdit = (user: UserInfo) => {
    setSelectedUser(user)
    roleForm.setFieldsValue({ roles: user.roles, reason: '' })
    setRoleModalOpen(true)
  }

  const handleRoleSave = async () => {
    const values = await roleForm.validateFields()
    if (!selectedUser) return
    await upsertUserRole({ user_id: selectedUser.user_id, roles: values.roles, reason: values.reason })
    message.success('角色已更新')
    setRoleModalOpen(false)
    load()
  }

  const handleOpenBindings = async (user: UserInfo) => {
    setSelectedUser(user)
    setBindDrawerOpen(true)
    const res = await listUserRegionBindings({ user_id: user.user_id })
    setBindings(res.bindings || [])
  }

  const handleBind = async (regionId: string, role: Role) => {
    if (!selectedUser) return
    await bindUserRegion({ user_id: selectedUser.user_id, region_id: regionId, role })
    message.success('绑定成功')
    const res = await listUserRegionBindings({ user_id: selectedUser.user_id })
    setBindings(res.bindings || [])
  }

  const handleUnbind = async (bindingId: string) => {
    await unbindUserRegion({ binding_id: bindingId })
    message.success('已解绑')
    if (selectedUser) {
      const res = await listUserRegionBindings({ user_id: selectedUser.user_id })
      setBindings(res.bindings || [])
    }
  }

  const columns = [
    { title: '用户名', dataIndex: 'username', key: 'username' },
    { title: '显示名', dataIndex: 'display_name', key: 'display_name' },
    { title: '角色', dataIndex: 'roles', key: 'roles', render: (roles: Role[]) => roles?.map((r) => <Tag key={r} color={ROLE_COLORS[r]}>{ROLE_LABELS[r]}</Tag>) },
    { title: '绑定区域数', key: 'bind_count', width: 100, render: (_: unknown, r: UserInfo) => r.region_bindings?.length || 0 },
    { title: '最后登录', dataIndex: 'last_login_at', key: 'last_login_at', width: 160, render: (v: string) => v ? dayjs(v).format('YYYY-MM-DD HH:mm') : '-' },
    {
      title: '操作', key: 'action', width: 180,
      render: (_: unknown, record: UserInfo) => (
        <Space>
          <Button type="link" size="small" onClick={() => handleRoleEdit(record)}>角色</Button>
          <Button type="link" size="small" onClick={() => handleOpenBindings(record)}>区域绑定</Button>
        </Space>
      ),
    },
  ]

  const [bindRegionId, setBindRegionId] = useState<string>()
  const [bindRole, setBindRole] = useState<Role>('viewer')

  return (
    <div>
      <PageHeader title="用户管理" description="管理平台用户角色与区域访问权限" />

      <div className="mb-4 flex gap-3">
        <Input.Search placeholder="搜索用户" style={{ width: 240 }} allowClear onSearch={setSearch} />
        <Select placeholder="角色" style={{ width: 140 }} allowClear onChange={setRoleFilter}
          options={[{ value: 'admin', label: '管理员' }, { value: 'operator', label: '操作员' }, { value: 'viewer', label: '查看者' }]} />
        <Button icon={<RefreshCw size={14} />} onClick={load}>刷新</Button>
      </div>

      <Table dataSource={users} columns={columns} rowKey="user_id" loading={loading}
        pagination={{ current: page, total, pageSize: 20, onChange: setPage, showTotal: (t) => `共 ${t} 条` }} />

      <Modal title={`角色分配 — ${selectedUser?.display_name || selectedUser?.username}`} open={roleModalOpen} onCancel={() => setRoleModalOpen(false)} onOk={handleRoleSave} destroyOnHidden>
        <Form form={roleForm} layout="vertical" className="mt-4">
          <Form.Item name="roles" label="角色" rules={[{ required: true }]}>
            <Checkbox.Group options={[{ label: '查看者', value: 'viewer' }, { label: '操作员', value: 'operator' }, { label: '管理员', value: 'admin' }]} />
          </Form.Item>
          <Form.Item name="reason" label="变更原因"><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>

      <Drawer title={`区域绑定 — ${selectedUser?.display_name || selectedUser?.username}`} open={bindDrawerOpen} onClose={() => setBindDrawerOpen(false)} width={480}>
        <div className="mb-4 flex gap-2">
          <RegionSelect value={bindRegionId} onChange={setBindRegionId} style={{ flex: 1 }} />
          <Select value={bindRole} onChange={setBindRole} style={{ width: 120 }}
            options={[{ value: 'viewer', label: '查看者' }, { value: 'operator', label: '操作员' }, { value: 'admin', label: '管理员' }]} />
          <Button type="primary" icon={<Link2 size={14} />} disabled={!bindRegionId} onClick={() => bindRegionId && handleBind(bindRegionId, bindRole)}>绑定</Button>
        </div>
        <Table dataSource={bindings} rowKey="binding_id" size="small" pagination={false}
          columns={[
            { title: '区域 ID', dataIndex: 'region_id', key: 'region_id', ellipsis: true },
            { title: '角色', dataIndex: 'role', key: 'role', width: 80, render: (v: Role) => <Tag color={ROLE_COLORS[v]}>{ROLE_LABELS[v]}</Tag> },
            { title: '操作', key: 'action', width: 60, render: (_: unknown, r: UserRegionBinding) => <Button type="link" size="small" danger icon={<Unlink size={14} />} onClick={() => handleUnbind(r.binding_id)} /> },
          ]}
        />
      </Drawer>
    </div>
  )
}
