import {
  Button,
  Divider,
  Input,
  Modal,
  Tag,
  Typography,
  message,
} from "antd";
import { LeftOutlined, RightOutlined } from "@ant-design/icons";
import { useState } from "react";
import type { ApplicationPlainEntity } from "@/shared/lib/api/generated/gateway/model";
import { ApplicationFactoryStatusActionTypeEnumEntity } from "@/shared/lib/api/generated/gateway/model/applicationFactoryStatusActionTypeEnumEntity";
import {
  useApplicationFactoryStatusMoveApplicationFactoryStatusMovePost,
  useApplicationSupervisorFactoryStatusMoveApplicationSupervisorFactoryStatusMovePost,
  getApplicationReadAllApplicationAllGetQueryKey,
} from "@/shared/lib/api/generated/gateway/applications/applications";
import { useQueryClient } from "@tanstack/react-query";

const { Title, Text } = Typography;
const { TextArea } = Input;

const PREVIOUS_STATUS_REASONS = [
  "Material defect found",
  "Incomplete assembly",
  "Quality issue detected",
  "Customer request",
  "Technical problem",
  "Other",
];

interface ApplicationDetailsModalProps {
  open: boolean;
  application: ApplicationPlainEntity | null;
  onClose: () => void;
  factoryStatusId?: number | null;
}

export const ApplicationDetailsModal = ({
  open,
  application,
  onClose,
  factoryStatusId,
}: ApplicationDetailsModalProps) => {
  const [actionComment, setActionComment] = useState("");
  const [messageApi, contextHolder] = message.useMessage();
  const queryClient = useQueryClient();
  const [showReasonSelect, setShowReasonSelect] = useState(false);
  const [selectedReasons, setSelectedReasons] = useState<string[]>([]);

  // Check if user is supervisor
  const isSupervisor =
    localStorage.getItem("__is_factory_supervisor") === "true";

  const invalidateQueries = () => {
    queryClient.invalidateQueries({
      queryKey: getApplicationReadAllApplicationAllGetQueryKey({
        factory_status_id: factoryStatusId,
      }),
    });
  };

  const onSuccessCallback = () => {
    messageApi.success("Holat muvaffaqiyatli o'zgartirildi");
    invalidateQueries();
    setActionComment("");
    setShowReasonSelect(false);
    setSelectedReasons([]);
    onClose();
  };

  const onErrorCallback = () => {
    messageApi.error("Holatni o'zgartirishda xatolik");
  };

  // Worker: Move factory status with action_type
  const factoryStatusMove =
    useApplicationFactoryStatusMoveApplicationFactoryStatusMovePost({
      mutation: {
        onSuccess: onSuccessCallback,
        onError: onErrorCallback,
      },
    });

  // Supervisor: Move factory status without action_type
  const supervisorFactoryStatusMove =
    useApplicationSupervisorFactoryStatusMoveApplicationSupervisorFactoryStatusMovePost(
      {
        mutation: {
          onSuccess: onSuccessCallback,
          onError: onErrorCallback,
        },
      }
    );

  // Both buttons always enabled (backend validates)
  const canGoPrevious = true;
  const canGoNext = true;

  const isLoading =
    factoryStatusMove.isPending || supervisorFactoryStatusMove.isPending;

  const handlePreviousClick = () => {
    setShowReasonSelect(true);
  };

  const handleReasonToggle = (reason: string) => {
    setSelectedReasons((prev) =>
      prev.includes(reason)
        ? prev.filter((r) => r !== reason)
        : [...prev, reason]
    );
  };

  const handleConfirmPrevious = () => {
    if (!application || selectedReasons.length === 0) return;

    const productionStatusReason = selectedReasons.join(", ");

    if (isSupervisor) {
      // Supervisor API: with action_type and production_status_reason for prev
      supervisorFactoryStatusMove.mutate({
        data: {
          action_type: ApplicationFactoryStatusActionTypeEnumEntity.prev,
          production_status_reason: productionStatusReason,
          factory_remark: actionComment || undefined,
        },
        params: { application_id: application.application_id },
      });
    } else {
      // Worker API: with action_type
      factoryStatusMove.mutate({
        data: {
          action_type: ApplicationFactoryStatusActionTypeEnumEntity.prev,
          production_status_reason: productionStatusReason,
          factory_remark: actionComment || undefined,
        },
        params: { application_id: application.application_id },
      });
    }
  };

  const handleNextStatus = () => {
    if (!application) return;

    if (isSupervisor) {
      // Supervisor API: with action_type for next
      supervisorFactoryStatusMove.mutate({
        data: {
          action_type: ApplicationFactoryStatusActionTypeEnumEntity.next,
          factory_remark: actionComment || undefined,
        },
        params: { application_id: application.application_id },
      });
    } else {
      // Worker API: with action_type for next
      factoryStatusMove.mutate({
        data: {
          action_type: ApplicationFactoryStatusActionTypeEnumEntity.next,
          factory_remark: actionComment || undefined,
        },
        params: { application_id: application.application_id },
      });
    }
  };

  const handleClose = () => {
    setShowReasonSelect(false);
    setSelectedReasons([]);
    setActionComment("");
    onClose();
  };

  const formatDate = (date: string | undefined) => {
    if (!date) return "-";
    return date.split("T")[0];
  };

  const formatTimestamp = (timestamp: number | undefined) => {
    if (!timestamp) return "-";
    const date = new Date(timestamp * 1000);
    return date.toLocaleString("uz-UZ", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <Modal
      open={open}
      onCancel={handleClose}
      footer={null}
      width={600}
      destroyOnClose
      title={
        application ? (
          <div className="flex items-center gap-3">
            <div>
              <Title level={5} className="!mb-0">
                Application Details
              </Title>
              <div className="flex items-center gap-2 mt-1">
                <Text type="secondary">
                  {application.unique_id?.substring(0, 8).toUpperCase()}
                </Text>
                {application.factory_status ? (
                  <Tag color="blue">{application.factory_status.name}</Tag>
                ) : (
                  <Tag color="default">Boshlanmagan</Tag>
                )}
              </div>
            </div>
          </div>
        ) : null
      }
    >
      {contextHolder}
      {application && (
        <>
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <Text type="secondary" className="block text-xs">
                Customer Name
              </Text>
              <Text className="font-medium">
                {application.customer?.name || "-"}
              </Text>
            </div>
            <div>
              <Text type="secondary" className="block text-xs">
                Assigned Worker
              </Text>
              <Text className="font-medium">
                {application.author?.name || "-"}
              </Text>
            </div>
            <div>
              <Text type="secondary" className="block text-xs">
                Created Date
              </Text>
              <Text className="font-medium">
                {formatDate(application.application_date)}
              </Text>
            </div>
            <div>
              <Text type="secondary" className="block text-xs">
                Last Update
              </Text>
              <Text className="font-medium">
                {formatTimestamp(application.updated_at)}
              </Text>
            </div>
          </div>

          <Divider className="my-4" />

          {/* Reason selection panel */}
          {showReasonSelect && (
            <div className="mb-4 p-4 bg-amber-50 border-2 border-amber-300 rounded-lg">
              <Text className="block mb-3 font-medium text-amber-800">
                Select reason for moving to previous status:
              </Text>
              <div className="grid grid-cols-2 gap-3">
                {PREVIOUS_STATUS_REASONS.map((reason) => (
                  <div
                    key={reason}
                    onClick={() => handleReasonToggle(reason)}
                    className={`p-3 border-2 rounded-lg cursor-pointer text-center transition-all ${
                      selectedReasons.includes(reason)
                        ? "border-amber-500 bg-amber-100 text-amber-800 font-medium"
                        : "border-amber-300 bg-white text-amber-700 hover:border-amber-400"
                    }`}
                  >
                    {reason}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <Text className="block mb-2 font-medium">
              Optional Action Comment
            </Text>
            <TextArea
              placeholder="Add a note about this status change..."
              value={actionComment}
              onChange={(e) => setActionComment(e.target.value)}
              rows={2}
            />

            <div className="grid grid-cols-2 gap-6 mt-6">
              {showReasonSelect ? (
                <Button
                  size="large"
                  icon={<LeftOutlined />}
                  onClick={handleConfirmPrevious}
                  disabled={selectedReasons.length === 0 || isLoading}
                  loading={
                    factoryStatusMove.isPending ||
                    supervisorFactoryStatusMove.isPending
                  }
                  className="h-14 text-base"
                  style={{
                    backgroundColor:
                      selectedReasons.length > 0 ? "#d97706" : undefined,
                    borderColor:
                      selectedReasons.length > 0 ? "#d97706" : undefined,
                    color: selectedReasons.length > 0 ? "white" : undefined,
                  }}
                >
                  Confirm Previous
                </Button>
              ) : (
                <Button
                  size="large"
                  icon={<LeftOutlined />}
                  onClick={handlePreviousClick}
                  disabled={!canGoPrevious || isLoading}
                  className="h-14 text-base"
                  style={{
                    backgroundColor: canGoPrevious ? "#d97706" : undefined,
                    borderColor: canGoPrevious ? "#d97706" : undefined,
                    color: canGoPrevious ? "white" : undefined,
                  }}
                >
                  Previous Status
                </Button>
              )}
              <Button
                size="large"
                type="primary"
                onClick={handleNextStatus}
                disabled={!canGoNext || isLoading}
                loading={!showReasonSelect && isLoading}
                className="h-14 text-base"
                style={{
                  backgroundColor: canGoNext && !isLoading ? "#16a34a" : undefined,
                  borderColor: canGoNext && !isLoading ? "#16a34a" : undefined,
                }}
              >
                Next Status
                <RightOutlined />
              </Button>
            </div>
          </div>
        </>
      )}
    </Modal>
  );
};
