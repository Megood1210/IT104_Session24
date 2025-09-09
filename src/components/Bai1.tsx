import React, { useState } from "react";
import {Card,Typography,message,Form,Input,Button,Table,Modal,} from "antd";
import {UserAddOutlined,ContactsOutlined,EditOutlined, DeleteOutlined, UnorderedListOutlined } from "@ant-design/icons";

interface Contact {
  id: number;
  name: string;
  phone: string;
}

const Bai1: React.FC = () => {
  const [contacts, setContacts] = useState<Contact[]>([
    { id: 1, name: "Nguyễn Văn A", phone: "0912345678" },
    { id: 2, name: "Trần Thị B", phone: "0987654321" },
    { id: 3, name: "Lê Văn C", phone: "0901234567" },
  ]);

  const [editing, setEditing] = useState<Contact | null>(null);
  const [deleting, setDeleting] = useState<Contact | null>(null);

  const addContact = (contact: Omit<Contact, "id">) => {
    if (!contact.name || !contact.phone) {
      message.error("Tên và số điện thoại không được để trống");
      return;
    }
    if (contacts.some((c) => c.phone === contact.phone)) {
      message.error("Số điện thoại không được trùng");
      return;
    }
    setContacts([...contacts, { id: Date.now(), ...contact }]);
    message.success("Thêm liên hệ thành công");
  };

  const updateContact = (id: number, updated: Omit<Contact, "id">) => {
    if (!updated.name || !updated.phone) {
      message.error("Tên và số điện thoại không được để trống");
      return;
    }
    if (contacts.some((c) => c.phone === updated.phone && c.id !== id)) {
      message.error("Số điện thoại đã tồn tại");
      return;
    }
    setContacts(
      contacts.map((c) => (c.id === id ? { ...c, ...updated } : c))
    );
    message.success("Cập nhật liên hệ thành công");
  };
  const deleteContact = (id: number) => {
    setContacts(contacts.filter((c) => c.id !== id));
    message.success("Xóa liên hệ thành công");
  };


  const ContactForm: React.FC<{
  initialValues?: Omit<Contact, "id">;
  onSubmit: (contact: Omit<Contact, "id">) => void;
  onCancel?: () => void;
  contacts?: Contact[]; 
  editingId?: number;     
}> = ({ initialValues, onSubmit, onCancel, contacts = [], editingId }) => {
  const [form] = Form.useForm();

  const handleFinish = (values: Omit<Contact, "id">) => {
    onSubmit(values);
    form.resetFields();
  };

  return (
    <Form
      form={form}
      layout="inline"
      initialValues={initialValues}
      onFinish={handleFinish}
      style={{ display: "flex", gap: 8, flexWrap: "wrap" }}
    >
      <Form.Item
        name="name"
        rules={[{ required: true, message: "Tên liên hệ không được để trống" }]}
        style={{ flex: 1 }}
      >
        <Input placeholder="Tên liên hệ" />
      </Form.Item>

      <Form.Item
        name="phone"
        rules={[
          { required: true, message: "Số điện thoại không được để trống" },
          {
            validator: (_, value) => {
              if (!value) return Promise.resolve();
              const exists = contacts.some(
                (c) => c.phone === value && c.id !== editingId
              );
              return exists
                ? Promise.reject("Số điện thoại đã tồn tại")
                : Promise.resolve();
            },
          },
        ]}
        style={{ flex: 1 }}
      >
        <Input placeholder="Số điện thoại" />
      </Form.Item>

      <Form.Item>
        <Button type="primary" htmlType="submit">
          {initialValues ? "Cập nhật" : "Thêm"}
        </Button>
      </Form.Item>

      {onCancel && (
        <Form.Item>
          <Button onClick={onCancel}>Hủy</Button>
        </Form.Item>
      )}
    </Form>
  );
};

  const columns = [
    {
      title: "Tên liên hệ",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "Số điện thoại",
      dataIndex: "phone",
      key: "phone",
    },
    {
      title: "Hành động",
      key: "actions",
      render: (_: any, record: Contact) => (
        <>
          <Button
            icon={<EditOutlined />}
            type="primary"
            style={{ marginRight: 8 }}
            onClick={() => setEditing(record)}
          >
            Sửa
          </Button>
          <Button
            icon={<DeleteOutlined />}
            type="primary"
            danger
            onClick={() => setDeleting(record)}
          >
            Xóa
          </Button>
        </>
      ),
    },
  ];

  return (
    <div style={{ maxWidth: 800, margin: "20px auto" }}>
      <Card
        title={
          <Typography.Title
            level={3}
            style={{ margin: 0, color: "white", textAlign: "center" }}
          >
            <ContactsOutlined /> Quản Lý Liên Hệ
          </Typography.Title>
        }
        headStyle={{ background: "green" }}
      >
        <Card
          title={<span style={{color: "green", fontWeight: "bold"}}><UserAddOutlined /> Thêm liên hệ mới</span>}
          style={{ marginBottom: 20 }}
        >
          <ContactForm onSubmit={addContact} contacts={contacts} />
        </Card>

        <Card title={<span style={{color: "green", fontWeight: "bold"}}><UnorderedListOutlined /> Danh sách liên hệ</span>}>
          <Table
            dataSource={contacts}
            columns={columns}
            rowKey="id"
            pagination={{
                pageSize: 5,
                position: ["bottomCenter"],
            }}
            />
        </Card>
      </Card>

      <Modal
        open={!!editing}
        title="Cập nhật liên hệ"
        footer={null}
        onCancel={() => setEditing(null)}
      >
        {editing && (
          <ContactForm
            initialValues={{ name: editing.name, phone: editing.phone }}
            onSubmit={(values) => {
              updateContact(editing.id, values);
              setEditing(null);
            }}
            onCancel={() => setEditing(null)}
            contacts={contacts}
            editingId={editing.id}
          />
        )}
      </Modal>

      <Modal
        open={!!deleting}
        title="Xác nhận xóa"
        onOk={() => {
          if (deleting) {
            deleteContact(deleting.id);
            setDeleting(null);
          }
        }}
        onCancel={() => setDeleting(null)}
        okText="Xóa"
        okButtonProps={{ danger: true }}
        cancelText="Hủy"
      >
        <p>Bạn có muốn xóa liên hệ "{deleting?.name}" không?</p>
      </Modal>
    </div>
  );
};

export default Bai1;
