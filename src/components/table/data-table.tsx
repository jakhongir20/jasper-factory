import { Table, Tag, Input, Empty, Result, Button, Select } from "antd";
import {
  SearchOutlined,
  ReloadOutlined,
  InboxOutlined,
  FilterOutlined,
} from "@ant-design/icons";
import type { ColumnsType, TablePaginationConfig } from "antd/es/table";
import { useState } from "react";
import { useApplicationReadAllApplicationAllGet } from "@/shared/lib/api/generated/gateway/applications/applications";
import { useFactoryStatusReadAllFactoryStatusAllGet } from "@/shared/lib/api/generated/gateway/factory-statuses/factory-statuses";
import type {
  ApplicationPlainEntity,
  FactoryStatusEntity,
} from "@/shared/lib/api/generated/gateway/model";
import { useDebounce } from "@/hooks/use-debounce";
import { ApplicationDetailsModal } from "@/components/modal/application-details-modal";

export const DataTable = () => {
  const [searchText, setSearchText] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [factoryStatusId, setFactoryStatusId] = useState<number | null>(null);
  const [selectedApplication, setSelectedApplication] =
    useState<ApplicationPlainEntity | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const debouncedSearch = useDebounce(searchText, 500);

  // Track previous search to reset page
  const [prevSearch, setPrevSearch] = useState(debouncedSearch);
  if (prevSearch !== debouncedSearch) {
    setPrevSearch(debouncedSearch);
    setCurrentPage(1);
  }

  // Track previous factory status to reset page
  const [prevFactoryStatus, setPrevFactoryStatus] = useState(factoryStatusId);
  if (prevFactoryStatus !== factoryStatusId) {
    setPrevFactoryStatus(factoryStatusId);
    setCurrentPage(1);
  }

  // Fetch factory statuses for filter
  const { data: factoryStatusesData, isLoading: isLoadingStatuses } =
    useFactoryStatusReadAllFactoryStatusAllGet({ limit: 100 });

  const {
    data: applicationsData,
    isLoading,
    isError,
    error,
    refetch,
  } = useApplicationReadAllApplicationAllGet({
    query: debouncedSearch || undefined,
    factory_status_id: factoryStatusId,
    offset: (currentPage - 1) * pageSize,
    limit: pageSize,
  });

  const columns: ColumnsType<ApplicationPlainEntity> = [
    {
      title: "Application ID",
      dataIndex: "unique_id",
      key: "unique_id",
      width: 100,
      render: (id: string) => (
        <span className="font-mono font-medium text-gray-700">
          {id ? id.substring(0, 5).toUpperCase() : "-"}
        </span>
      ),
    },
    {
      title: "Customer Name",
      key: "customer_name",
      width: 200,
      render: (_: unknown, record: ApplicationPlainEntity) =>
        record.customer?.name || "-",
    },
    {
      title: "Created Date",
      dataIndex: "application_date",
      key: "application_date",
      width: 120,
      render: (date: string) => {
        if (!date) return "-";
        return date.split("T")[0];
      },
    },
    {
      title: "Current Status",
      key: "factory_status",
      width: 150,
      render: (_: unknown, record: ApplicationPlainEntity) =>
        record.factory_status ? (
          <Tag color="blue" className="rounded-md">
            {record.factory_status.name}
          </Tag>
        ) : (
          "-"
        ),
    },
    {
      title: "Assigned Worker",
      key: "author",
      width: 160,
      render: (_: unknown, record: ApplicationPlainEntity) =>
        record.author?.name || "-",
    },
    {
      title: "Last Update",
      dataIndex: "updated_at",
      key: "updated_at",
      width: 160,
      render: (timestamp: number) => {
        if (!timestamp) return "-";
        const date = new Date(timestamp * 1000);
        return date.toLocaleString("uz-UZ", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
        });
      },
    },
  ];

  const handleTableChange = (pagination: TablePaginationConfig) => {
    if (pagination.current) {
      setCurrentPage(pagination.current);
    }
    if (pagination.pageSize) {
      setPageSize(pagination.pageSize);
    }
  };

  if (isError) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-8">
        <Result
          status="error"
          title="Ma'lumotlarni yuklashda xatolik"
          subTitle={error?.message || "Noma'lum xatolik yuz berdi"}
          extra={
            <Button
              type="primary"
              icon={<ReloadOutlined />}
              onClick={() => refetch()}
            >
              Qayta urinish
            </Button>
          }
        />
      </div>
    );
  }

  // Prepare factory status options for Select
  const factoryStatusOptions = [
    { value: null, label: "Barcha holatlar" },
    ...(factoryStatusesData?.results || []).map((status: FactoryStatusEntity) => ({
      value: status.factory_status_id,
      label: status.name,
    })),
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm">
      <div className="flex flex-wrap justify-between items-center p-4 gap-4">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <Input
            placeholder="ID, mijoz, telefon bo'yicha qidirish..."
            prefix={<SearchOutlined className="text-gray-400" />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="w-full sm:max-w-md lg:max-w-sm"
            size="large"
            allowClear
          />
          <Select
            placeholder="Fabrika holati"
            value={factoryStatusId}
            onChange={(value) => setFactoryStatusId(value)}
            options={factoryStatusOptions}
            loading={isLoadingStatuses}
            className="w-48"
            size="large"
            allowClear
            suffixIcon={<FilterOutlined />}
          />
        </div>
        <Button
          icon={<ReloadOutlined />}
          onClick={() => refetch()}
          loading={isLoading}
        >
          Yangilash
        </Button>
      </div>
      <Table
        columns={columns}
        dataSource={applicationsData?.results || []}
        rowKey="application_id"
        loading={isLoading}
        onChange={handleTableChange}
        scroll={{ x: 960 }}
        onRow={(record) => ({
          onClick: () => {
            setSelectedApplication(record);
            setIsModalOpen(true);
          },
          className: "cursor-pointer hover:bg-gray-50",
        })}
        pagination={{
          current: currentPage,
          pageSize: pageSize,
          total: applicationsData?.pagination?.total_count || 0,
          showSizeChanger: true,
          showTotal: (total, range) =>
            `${range[0]}-${range[1]} / ${total} ta`,
          pageSizeOptions: ["10", "20", "50", "100"],
        }}
        locale={{
          emptyText: (
            <Empty
              image={<InboxOutlined className="text-6xl text-gray-300" />}
              description={
                <div className="text-gray-500">
                  <p className="text-lg font-medium">Arizalar topilmadi</p>
                  <p className="text-sm">
                    Qidiruv so'rovini o'zgartirib ko'ring
                  </p>
                </div>
              }
            />
          ),
        }}
      />

      <ApplicationDetailsModal
        open={isModalOpen}
        application={selectedApplication}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedApplication(null);
        }}
        factoryStatusId={factoryStatusId}
      />
    </div>
  );
};
