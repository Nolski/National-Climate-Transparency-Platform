import { useEffect, useState } from 'react';
import {
  Button,
  Card,
  Checkbox,
  Col,
  Input,
  message,
  Modal,
  Row,
  Tag,
  Tooltip,
  Typography,
} from 'antd';
import {
  KeyOutlined,
  CopyOutlined,
  DeleteOutlined,
  PlusOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons';
import { useConnection } from '../../Context/ConnectionContext/connectionContext';
import { useTranslation } from 'react-i18next';
import './apiKeyManagement.scss';

const { Title, Text, Paragraph } = Typography;

interface KeyStatus {
  hasKey: boolean;
  prefix?: string;
  name?: string;
  createdAt?: string;
  expiresAt?: string | null;
  lastUsedAt?: string | null;
  revoked?: boolean;
}

const ApiKeyManagement = () => {
  const { get, post, delete: del } = useConnection();
  const { t } = useTranslation(['common']);
  const [keyStatus, setKeyStatus] = useState<KeyStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [generateModalVisible, setGenerateModalVisible] = useState(false);
  const [revokeModalVisible, setRevokeModalVisible] = useState(false);
  const [keyName, setKeyName] = useState('');
  const [nonExpiring, setNonExpiring] = useState(false);
  const [newKey, setNewKey] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);

  const fetchKeyStatus = async () => {
    setLoading(true);
    try {
      const response = await get('national/api-keys');
      if (response?.data) {
        setKeyStatus(response.data);
      }
    } catch (err: any) {
      message.error('Failed to fetch API key status');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKeyStatus();
  }, []);

  const handleGenerate = async () => {
    if (!keyName.trim()) {
      message.warning('Please provide a name for the API key');
      return;
    }
    setGenerating(true);
    try {
      const response = await post('national/api-keys', {
        name: keyName.trim(),
        nonExpiring,
      });
      if (response?.data?.key) {
        setNewKey(response.data.key);
        setGenerateModalVisible(false);
        setKeyName('');
        setNonExpiring(false);
        await fetchKeyStatus();
      }
    } catch (err: any) {
      message.error(err?.message || 'Failed to generate API key');
    } finally {
      setGenerating(false);
    }
  };

  const handleRevoke = async () => {
    try {
      await del('national/api-keys');
      message.success('API key revoked');
      setRevokeModalVisible(false);
      setNewKey(null);
      await fetchKeyStatus();
    } catch (err: any) {
      message.error(err?.message || 'Failed to revoke API key');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    message.success('Copied to clipboard');
  };

  return (
    <div className="api-key-management content-container">
      <div className="title-bar">
        <div className="body-title">
          <KeyOutlined className="title-icon" />
          <Title level={4} style={{ margin: 0 }}>
            REST API Key Management
          </Title>
        </div>
      </div>

      {newKey && (
        <Card className="new-key-card" style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
            <ExclamationCircleOutlined style={{ color: '#faad14', fontSize: 20, marginRight: 8 }} />
            <Text strong style={{ color: '#faad14' }}>
              Store this key securely — it will not be shown again
            </Text>
          </div>
          <Input.Group compact style={{ display: 'flex' }}>
            <Input value={newKey} readOnly style={{ fontFamily: 'monospace', flex: 1 }} />
            <Tooltip title="Copy to clipboard">
              <Button icon={<CopyOutlined />} onClick={() => copyToClipboard(newKey)} />
            </Tooltip>
          </Input.Group>
        </Card>
      )}

      <Card loading={loading}>
        {keyStatus?.hasKey ? (
          <div>
            <Row gutter={[24, 16]}>
              <Col span={8}>
                <Text type="secondary">Name</Text>
                <br />
                <Text strong>{keyStatus.name}</Text>
              </Col>
              <Col span={8}>
                <Text type="secondary">Key Prefix</Text>
                <br />
                <Text code>{keyStatus.prefix}...</Text>
              </Col>
              <Col span={8}>
                <Text type="secondary">Status</Text>
                <br />
                <Tag color="green">Active</Tag>
              </Col>
            </Row>
            <Row gutter={[24, 16]} style={{ marginTop: 16 }}>
              <Col span={8}>
                <Text type="secondary">Created</Text>
                <br />
                <Text>
                  {keyStatus.createdAt ? new Date(keyStatus.createdAt).toLocaleDateString() : '—'}
                </Text>
              </Col>
              <Col span={8}>
                <Text type="secondary">Expires</Text>
                <br />
                <Text>
                  {keyStatus.expiresAt
                    ? new Date(keyStatus.expiresAt).toLocaleDateString()
                    : 'Never'}
                </Text>
              </Col>
              <Col span={8}>
                <Text type="secondary">Last Used</Text>
                <br />
                <Text>
                  {keyStatus.lastUsedAt
                    ? new Date(keyStatus.lastUsedAt).toLocaleDateString()
                    : 'Never'}
                </Text>
              </Col>
            </Row>
            <div style={{ marginTop: 24, display: 'flex', gap: 12 }}>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => setGenerateModalVisible(true)}
              >
                Regenerate Key
              </Button>
              <Button danger icon={<DeleteOutlined />} onClick={() => setRevokeModalVisible(true)}>
                Revoke Key
              </Button>
            </div>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <KeyOutlined style={{ fontSize: 48, color: '#bfbfbf', marginBottom: 16 }} />
            <Title level={5} type="secondary">
              No API Key
            </Title>
            <Paragraph type="secondary">
              Generate an API key to access the REST API from external systems.
            </Paragraph>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => setGenerateModalVisible(true)}
            >
              Generate API Key
            </Button>
          </div>
        )}
      </Card>

      <Card title="Usage" style={{ marginTop: 24 }}>
        <Paragraph>
          Use the API key in the <Text code>x-api-key</Text> header when making requests to the REST
          API.
        </Paragraph>
        <Paragraph>
          <Text strong>Example:</Text>
        </Paragraph>
        <pre style={{ background: '#f5f5f5', padding: 16, borderRadius: 4, overflow: 'auto' }}>
          {`curl -H "x-api-key: YOUR_API_KEY" \\
  ${window.location.origin}/api/v1/actions`}
        </pre>
        <Paragraph style={{ marginTop: 16 }}>
          <Text strong>Swagger Documentation:</Text>{' '}
          <a href="/api/v1" target="_blank" rel="noopener noreferrer">
            /api/v1
          </a>
        </Paragraph>
      </Card>

      <Modal
        title="Generate API Key"
        open={generateModalVisible}
        onOk={handleGenerate}
        onCancel={() => {
          setGenerateModalVisible(false);
          setKeyName('');
          setNonExpiring(false);
        }}
        confirmLoading={generating}
        okText="Generate"
      >
        {keyStatus?.hasKey && (
          <Paragraph type="warning" style={{ marginBottom: 16 }}>
            <ExclamationCircleOutlined /> Generating a new key will revoke the existing one.
          </Paragraph>
        )}
        <div style={{ marginBottom: 16 }}>
          <Text strong>Key Name</Text>
          <Input
            placeholder="e.g., Ministry of Energy Integration"
            value={keyName}
            onChange={(e) => setKeyName(e.target.value)}
            style={{ marginTop: 8 }}
          />
        </div>
        <Checkbox checked={nonExpiring} onChange={(e) => setNonExpiring(e.target.checked)}>
          Non-expiring (default is 1 year)
        </Checkbox>
      </Modal>

      <Modal
        title="Revoke API Key"
        open={revokeModalVisible}
        onOk={handleRevoke}
        onCancel={() => setRevokeModalVisible(false)}
        okText="Revoke"
        okButtonProps={{ danger: true }}
      >
        <Paragraph>
          Are you sure you want to revoke the current API key? Any integrations using this key will
          stop working immediately.
        </Paragraph>
      </Modal>
    </div>
  );
};

export default ApiKeyManagement;
