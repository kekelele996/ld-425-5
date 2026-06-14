import { Button, Card, DatePicker, Divider, Form, List, Modal, Space, Tag, Typography, message } from 'antd';
import { useEffect, useState } from 'react';
import dayjs, { Dayjs } from 'dayjs';
import { History, CalendarDays, PencilLine } from 'lucide-react';
import { StatusBadge } from '../components/common/StatusBadge';
import { Timeline } from '../components/common/Timeline';
import { useConstructionStore } from '../stores/constructionStore';
import { ConstructionNode } from '../types';

const { Title, Text, Paragraph } = Typography;
const { RangePicker } = DatePicker;

interface EditFormValues {
  dateRange: [Dayjs, Dayjs];
  changeReason: string;
}

const phaseNameMap: Record<string, string> = {
  Demolition: '拆除工程',
  Plumbing: '水电工程',
  Carpentry: '木工工程',
  Tiling: '泥瓦工程',
  Painting: '油漆工程',
  Installation: '安装工程',
  SoftFurnishing: '软装工程'
};

export function ConstructionProgress() {
  const { nodes, changeHistory, fetchNodes, inspectNode, updateNodeDates, fetchChangeHistory, clearChangeHistory } = useConstructionStore();
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [currentNode, setCurrentNode] = useState<ConstructionNode | null>(null);
  const [editForm] = Form.useForm<EditFormValues>();
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    void fetchNodes();
  }, [fetchNodes]);

  const openEditModal = (node: ConstructionNode) => {
    setCurrentNode(node);
    editForm.setFieldsValue({
      dateRange: [dayjs(node.plannedStartDate), dayjs(node.plannedEndDate)],
      changeReason: ''
    });
    setEditModalOpen(true);
  };

  const openDetailModal = async (node: ConstructionNode) => {
    setCurrentNode(node);
    await fetchChangeHistory(node.id);
    setDetailModalOpen(true);
  };

  const handleEditSubmit = async () => {
    if (!currentNode) return;
    try {
      const values = await editForm.validateFields();
      const [start, end] = values.dateRange;
      const startStr = start.format('YYYY-MM-DD');
      const endStr = end.format('YYYY-MM-DD');
      if (startStr === currentNode.plannedStartDate && endStr === currentNode.plannedEndDate) {
        message.info('计划时间未发生变更');
        setEditModalOpen(false);
        return;
      }
      setSubmitting(true);
      await updateNodeDates(currentNode.id, startStr, endStr, values.changeReason);
      message.success('计划时间已更新');
      setEditModalOpen(false);
    } catch {
      // 验证失败，不处理
    } finally {
      setSubmitting(false);
    }
  };

  const handleDetailClose = () => {
    setDetailModalOpen(false);
    clearChangeHistory();
  };

  const formatDateRange = (start: string, end: string) => `${start} 至 ${end}`;

  const getDateDiff = (oldStart: string, oldEnd: string, newStart: string, newEnd: string) => {
    const oldDuration = dayjs(oldEnd).diff(dayjs(oldStart), 'day') + 1;
    const newDuration = dayjs(newEnd).diff(dayjs(newStart), 'day') + 1;
    const startDiff = dayjs(newStart).diff(dayjs(oldStart), 'day');
    const endDiff = dayjs(newEnd).diff(dayjs(oldEnd), 'day');
    const durationDiff = newDuration - oldDuration;

    const parts: string[] = [];
    if (startDiff !== 0) parts.push(`开始${startDiff > 0 ? '延后' : '提前'}${Math.abs(startDiff)}天`);
    if (endDiff !== 0) parts.push(`结束${endDiff > 0 ? '延后' : '提前'}${Math.abs(endDiff)}天`);
    if (durationDiff !== 0) parts.push(`工期${durationDiff > 0 ? '增加' : '缩短'}${Math.abs(durationDiff)}天`);
    return parts.length > 0 ? parts.join('，') : '无变化';
  };

  return (
    <div>
      <Title level={2}>施工进度</Title>
      <Card className="section">
        <Timeline nodes={nodes} />
      </Card>
      <div className="grid section">
        {nodes.map((node) => (
          <Card
            key={node.id}
            title={
              <Space>
                <span>{phaseNameMap[node.name] ?? node.name}</span>
                <StatusBadge status={node.acceptanceStatus} />
              </Space>
            }
            extra={
              <Space>
                <Button icon={<History size={14} />} size="small" onClick={() => void openDetailModal(node)}>
                  详情
                </Button>
                <Button icon={<PencilLine size={14} />} size="small" type="primary" onClick={() => openEditModal(node)}>
                  调整计划
                </Button>
              </Space>
            }
          >
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              <div>
                <Text type="secondary">计划工期：</Text>
                <Text strong>
                  <CalendarDays size={14} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                  {formatDateRange(node.plannedStartDate, node.plannedEndDate)}
                </Text>
              </div>
              {node.actualStartDate && (
                <div>
                  <Text type="secondary">实际开始：</Text>
                  <Text>{node.actualStartDate}</Text>
                </div>
              )}
              {node.actualEndDate && (
                <div>
                  <Text type="secondary">实际完成：</Text>
                  <Text>{node.actualEndDate}</Text>
                </div>
              )}
              <div>
                <Text type="secondary">验收状态：</Text>
                <StatusBadge status={node.status} />
              </div>
              {node.acceptanceNote && (
                <div>
                  <Text type="secondary">验收备注：</Text>
                  <Paragraph style={{ marginBottom: 0 }} ellipsis={{ rows: 2 }}>
                    {node.acceptanceNote}
                  </Paragraph>
                </div>
              )}
              <Space>
                <Button type="primary" onClick={() => void inspectNode(node.id, true)}>
                  验收通过
                </Button>
                <Button danger onClick={() => void inspectNode(node.id, false)}>
                  标记整改
                </Button>
              </Space>
            </Space>
          </Card>
        ))}
      </div>

      <Modal
        title={`调整计划 - ${currentNode ? phaseNameMap[currentNode.name] ?? currentNode.name : ''}`}
        open={editModalOpen}
        onOk={handleEditSubmit}
        onCancel={() => setEditModalOpen(false)}
        confirmLoading={submitting}
        okText="确认调整"
        cancelText="取消"
        width={560}
      >
        {currentNode && (
          <Form form={editForm} layout="vertical" style={{ marginTop: 16 }}>
            <div style={{ marginBottom: 16, padding: 12, background: '#f5f5f5', borderRadius: 6 }}>
              <Text type="secondary">当前计划：</Text>
              <Text strong>{formatDateRange(currentNode.plannedStartDate, currentNode.plannedEndDate)}</Text>
              <Text type="secondary" style={{ marginLeft: 12 }}>
                （工期 {dayjs(currentNode.plannedEndDate).diff(dayjs(currentNode.plannedStartDate), 'day') + 1} 天）
              </Text>
            </div>
            <Form.Item
              label="新计划工期"
              name="dateRange"
              rules={[{ required: true, message: '请选择计划工期' }]}
            >
              <RangePicker style={{ width: '100%' }} format="YYYY-MM-DD" />
            </Form.Item>
            <Form.Item
              label="变更原因"
              name="changeReason"
              rules={[
                { required: true, message: '请填写变更原因' },
                { min: 5, message: '变更原因至少5个字' }
              ]}
            >
              <Form.Item noStyle>
                <textarea
                  style={{
                    width: '100%',
                    minHeight: 80,
                    padding: '8px 12px',
                    border: '1px solid #d9d9d9',
                    borderRadius: 6,
                    resize: 'vertical',
                    fontFamily: 'inherit',
                    fontSize: 14,
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                  placeholder="请详细说明变更原因，便于后续追溯（如：材料延迟到货、业主要求调整等）"
                />
              </Form.Item>
            </Form.Item>
          </Form>
        )}
      </Modal>

      <Modal
        title={`节点详情 - ${currentNode ? phaseNameMap[currentNode.name] ?? currentNode.name : ''}`}
        open={detailModalOpen}
        onCancel={handleDetailClose}
        footer={null}
        width={720}
      >
        {currentNode && (
          <Space direction="vertical" style={{ width: '100%' }} size="large">
            <div>
              <Title level={5} style={{ marginBottom: 12 }}>
                基本信息
              </Title>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 24px' }}>
                <div>
                  <Text type="secondary">节点名称：</Text>
                  <Text strong>{phaseNameMap[currentNode.name] ?? currentNode.name}</Text>
                </div>
                <div>
                  <Text type="secondary">验收状态：</Text>
                  <StatusBadge status={currentNode.acceptanceStatus} />
                </div>
                <div>
                  <Text type="secondary">计划工期：</Text>
                  <Text strong>{formatDateRange(currentNode.plannedStartDate, currentNode.plannedEndDate)}</Text>
                </div>
                <div>
                  <Text type="secondary">计划工期天数：</Text>
                  <Text strong>{dayjs(currentNode.plannedEndDate).diff(dayjs(currentNode.plannedStartDate), 'day') + 1} 天</Text>
                </div>
                <div>
                  <Text type="secondary">实际开始：</Text>
                  <Text>{currentNode.actualStartDate ?? '—'}</Text>
                </div>
                <div>
                  <Text type="secondary">实际完成：</Text>
                  <Text>{currentNode.actualEndDate ?? '—'}</Text>
                </div>
                <div>
                  <Text type="secondary">进度状态：</Text>
                  <StatusBadge status={currentNode.status} />
                </div>
              </div>
              {currentNode.acceptanceNote && (
                <div style={{ marginTop: 12 }}>
                  <Text type="secondary">验收备注：</Text>
                  <Paragraph style={{ marginTop: 4, marginBottom: 0 }}>{currentNode.acceptanceNote}</Paragraph>
                </div>
              )}
            </div>

            <Divider style={{ margin: 0 }} />

            <div>
              <Space style={{ marginBottom: 12 }}>
                <History size={18} />
                <Title level={5} style={{ margin: 0 }}>
                  计划变更记录
                </Title>
                <Tag color="blue">{changeHistory.length} 条记录</Tag>
              </Space>
              {changeHistory.length === 0 ? (
                <div style={{ padding: '32px 0', textAlign: 'center', color: '#999' }}>
                  暂无变更记录
                </div>
              ) : (
                <List
                  itemLayout="vertical"
                  dataSource={changeHistory}
                  renderItem={(item) => (
                    <List.Item key={item.id}>
                      <List.Item.Meta
                        title={
                          <Space>
                            <Tag color="orange">计划调整</Tag>
                            <Text>{dayjs(item.createdAt).format('YYYY-MM-DD HH:mm')}</Text>
                            <Text type="secondary">操作人：{item.operatorName}</Text>
                          </Space>
                        }
                        description={
                          <div style={{ marginTop: 8 }}>
                            <Space direction="vertical" size="small" style={{ width: '100%' }}>
                              <div>
                                <Text type="secondary">原计划：</Text>
                                <Text delete type="secondary">
                                  {formatDateRange(item.oldPlannedStartDate, item.oldPlannedEndDate)}
                                </Text>
                              </div>
                              <div>
                                <Text type="secondary">新计划：</Text>
                                <Text strong>{formatDateRange(item.newPlannedStartDate, item.newPlannedEndDate)}</Text>
                              </div>
                              <div>
                                <Text type="secondary">变更影响：</Text>
                                <Tag color={item.newPlannedEndDate > item.oldPlannedEndDate ? 'red' : 'green'}>
                                  {getDateDiff(
                                    item.oldPlannedStartDate,
                                    item.oldPlannedEndDate,
                                    item.newPlannedStartDate,
                                    item.newPlannedEndDate
                                  )}
                                </Tag>
                              </div>
                              <div>
                                <Text type="secondary">变更原因：</Text>
                                <Paragraph style={{ marginTop: 4, marginBottom: 0, whiteSpace: 'pre-wrap' }}>
                                  {item.changeReason}
                                </Paragraph>
                              </div>
                            </Space>
                          </div>
                        }
                      />
                    </List.Item>
                  )}
                />
              )}
            </div>
          </Space>
        )}
      </Modal>
    </div>
  );
}
