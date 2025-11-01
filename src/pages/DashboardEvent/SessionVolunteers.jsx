import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { volunteerApi } from "@/api/volunteerApi";
import { getSessionByEvent } from "@/api/EventSes/eventsession";
import { getEventStatistics } from "@/api/Statistics/statistics";

import API from "@/api/axios";
import { toast } from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Search, Plus, Trash2, UserCheck, Clock, MapPin } from "lucide-react";
import TabEvent from "@/components/common/TabEvent.jsx";
import notificationsApi from "@/api/Notifications/notifications";

const SessionVolunteers = () => {
  const { eventId } = useParams();
  const [sessions, setSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);
  const [volunteers, setVolunteers] = useState([]);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [foundUser, setFoundUser] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [conflictWarning, setConflictWarning] = useState(null);
  const isUserAssignedToSession = (userId) => {
    if (!userId || !Array.isArray(volunteers)) return false;
    return volunteers.some(v => v.user_id === userId || v.volunteer?.user_id === userId);
  };

  useEffect(() => {
    loadSessions();
  }, [eventId]);

  useEffect(() => {
    if (selectedSession) {
      loadVolunteers();
    }
  }, [selectedSession]);

  // Không load trước danh sách user nữa

  // Không còn lọc danh sách local

  const loadSessions = async () => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await getSessionByEvent(eventId, token);
      setSessions(response.data || []);
      if (response.data && response.data.length > 0) {
        setSelectedSession(response.data[0]);
      }
    } catch (error) {
      toast.error("Không thể tải danh sách phiên sự kiện");
    }
  };

  const loadVolunteers = async () => {
    if (!selectedSession) return;
    setLoading(true);
    try {
      const response = await volunteerApi.getBySession(selectedSession.sess_id);

      // Xử lý response data - API trả về object grouped by role
      let allVolunteers = [];
      if (Array.isArray(response)) {
        allVolunteers = response;
      } else if (typeof response === "object") {
        // Xử lý khi response là object (grouped by role number như key "9")
        Object.values(response).forEach((volunteerList) => {
          if (Array.isArray(volunteerList)) {
            allVolunteers.push(...volunteerList);
          }
        });
      } else if (response.data) {
        if (Array.isArray(response.data)) {
          allVolunteers = response.data;
        } else if (typeof response.data === "object") {
          Object.values(response.data).forEach((volunteerList) => {
            if (Array.isArray(volunteerList)) {
              allVolunteers.push(...volunteerList);
            }
          });
        }
      }

      setVolunteers(allVolunteers);
    } catch (error) {
      toast.error("Không thể tải danh sách tình nguyện viên");
    } finally {
      setLoading(false);
    }
  };

  const handleSearchUser = async () => {
    if (!searchTerm?.trim()) {
      toast.error("Nhập mã số sinh viên hoặc mã công tác");
      return;
    }

    try {
      setSearching(true);
      setFoundUser(null);
      setSelectedUser(null);
      setConflictWarning(null);

      // Tìm theo mã SV trước (API hiện có)
      const res = await notificationsApi.checkStudentIds([searchTerm.trim()]);
      const found = Array.isArray(res?.found) ? res.found[0] : null;

      if (!found) {
        toast.error("Không tìm thấy người dùng phù hợp");
        return;
      }

      setFoundUser(found);
      setSelectedUser(found);
    } catch (e) {
      toast.error("Lỗi khi tìm kiếm người dùng");
    } finally {
      setSearching(false);
    }
  };

  const handleAssignVolunteer = async () => {
    if (!selectedUser || !selectedSession) return;
    if (isUserAssignedToSession(selectedUser.user_id)) {
      toast.error("Người dùng này đã được phân trong phiên hiện tại");
      return;
    }

    try {
      await volunteerApi.assignVolunteer({
        sess_id: selectedSession.sess_id,
        user_id: selectedUser.user_id,
        vol_role: 1,
      });

      toast.success("Phân công tình nguyện viên thành công!");
      setIsAssignModalOpen(false);
      setSelectedUser(null);
      setSearchTerm("");
      loadVolunteers();
    } catch (error) {
      if (error.response?.status === 409) {
        const message = error.response?.data?.message;

        // Kiểm tra nếu là xung đột thời gian
        if (message?.includes("cùng thời gian")) {
          setConflictWarning({
            user: selectedUser,
            message: "User này đang làm Tình nguyện viên ở phiên khác cùng thời gian!",
          });
        } else {
          toast.error(message || "Không thể phân công");
        }
      } else {
        toast.error("Lỗi khi phân công tình nguyện viên");
      }
    }
  };

  const handleDeleteVolunteer = async (volunteerId) => {
    if (!confirm("Bạn có chắc chắn muốn hủy phân công tình nguyện viên này?")) {
      return;
    }

    try {
      await volunteerApi.delete(volunteerId);
      toast.success("Hủy phân công thành công!");
      loadVolunteers();
    } catch (error) {
      toast.error("Không thể hủy phân công");
    }
  };

  const handleUserSelect = (user) => {
    if (isUserAssignedToSession(user?.user_id)) return;
    setSelectedUser(user);
    setConflictWarning(null);
  };

  const formatTime = (datetime) => {
    if (!datetime) return "";
    const date = new Date(datetime);
    return date.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDate = (datetime) => {
    if (!datetime) return "";
    const date = new Date(datetime);
    return date.toLocaleDateString("vi-VN");
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-2">Quản lý Sự kiện</h1>
        <p className="text-gray-600">
          Quản lý các thông tin và tình nguyện viên cho sự kiện
        </p>
      </div>

      {/* Tabs Navigation */
      }
      <div className="mb-6 border-b">
        <TabEvent activeTab="shift" eventId={eventId} />
      </div>

      {/* Layout 2 cột */}
      <div className="grid grid-cols-12 gap-6">
        {/* Cột trái: Danh sách Phiên */}
        <div className="col-span-4 bg-white rounded-lg shadow p-4">
          <h2 className="font-semibold mb-3 text-lg">Chọn Phiên sự kiện</h2>
          <div className="space-y-3 max-h-[600px] overflow-y-auto scrollbar-hide">
            {sessions.map((session) => (
              <div
                key={session.sess_id}
                onClick={() => setSelectedSession(session)}
                className={`p-4 border rounded-lg cursor-pointer transition-all ${
                  selectedSession?.sess_id === session.sess_id
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-200 hover:border-blue-300"
                }`}
              >
                <div className="flex items-center mb-2">
                  <Clock className="w-4 h-4 mr-2 text-gray-500" />
                  <span className="font-semibold text-sm">
                    {session.sess_name}
                  </span>
                </div>
                <div className="text-sm text-gray-600">
                  <div className="font-medium text-gray-800">
                    {formatTime(session.sess_start_time)} -{" "}
                    {formatTime(session.sess_end_time)}
                  </div>
                  <div className="text-xs mt-1 text-gray-500">
                    {formatDate(session.sess_start_time)}
                  </div>
                </div>
                {session.sess_location && (
                  <div className="flex items-center mt-2 text-sm text-gray-500">
                    <MapPin className="w-3 h-3 mr-1" />
                    {session.sess_location}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Cột phải: Danh sách TNV */}
        <div className="col-span-8 bg-white rounded-lg shadow">
          {selectedSession ? (
            <>
              <div className="p-4 border-b flex justify-between items-center">
                <h2 className="font-semibold text-lg">Danh sách Tình nguyện viên</h2>
            <Button onClick={() => setIsAssignModalOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Thêm Tình nguyện viên
            </Button>
          </div>

          {loading ? (
            <div className="p-8 text-center">Đang tải...</div>
          ) : volunteers.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              Chưa có tình nguyện viên nào
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="p-3 text-left text-sm font-medium text-gray-700">STT</th>
                    <th className="p-3 text-left text-sm font-medium text-gray-700">Avatar</th>
                    <th className="p-3 text-left text-sm font-medium text-gray-700">Tên</th>
                    <th className="p-3 text-left text-sm font-medium text-gray-700">Email</th>
                    <th className="p-3 text-left text-sm font-medium text-gray-700">Mã SV</th>
                    <th className="p-3 text-left text-sm font-medium text-gray-700">Thời gian phiên</th>
                    <th className="p-3 text-left text-sm font-medium text-gray-700">Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {volunteers.map((volunteer, index) => (
                    <tr key={volunteer.vol_id} className="border-t hover:bg-gray-50">
                      <td className="p-3">{index + 1}</td>
                      <td className="p-3">
                        <img
                          src={volunteer.volunteer?.avatar_url || "/assets/no-image.svg"}
                          alt={volunteer.volunteer?.full_name || "User"}
                          className="w-8 h-8 rounded-full object-cover"
                          onError={(e) => {
                            e.target.src = "/images/no-image.svg";
                          }}
                        />
                      </td>
                      <td className="p-3 font-medium">{volunteer.volunteer?.full_name}</td>
                      <td className="p-3 text-sm text-gray-600">{volunteer.volunteer?.email}</td>
                      <td className="p-3 text-sm">{volunteer.volunteer?.student_id}</td>
                      <td className="p-3 text-sm text-gray-600">
                        <div className="font-medium text-gray-800 whitespace-nowrap">{formatTime(selectedSession.sess_start_time)} - {formatTime(selectedSession.sess_end_time)}</div>
                        <div className="text-xs text-gray-500 mt-1">{formatDate(selectedSession.sess_start_time)}</div>
                      </td>
                      <td className="p-3">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteVolunteer(volunteer.vol_id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
              </>
            ) : (
              <div className="p-8 text-center text-gray-500">
                Chọn một phiên sự kiện để xem danh sách tình nguyện viên
              </div>
            )}
        </div>
      </div>

      {/* Modal Phân công TNV */}
      <Dialog open={isAssignModalOpen} onOpenChange={setIsAssignModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Phân công Tình nguyện viên mới</DialogTitle>
          </DialogHeader>

          <div className="py-4">
            {/* Cảnh báo xung đột */}
            {conflictWarning && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-start">
                  <UserCheck className="w-5 h-5 text-red-600 mr-2 mt-0.5" />
                  <div>
                    <p className="font-semibold text-red-800">
                      {conflictWarning.message}
                    </p>
                    <p className="text-sm text-red-700 mt-1">
                      Không thể phân công user này vì đang làm Tình nguyện viên đang tham gia phiên khác cùng thời gian.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Form tìm kiếm đơn: chỉ nhập mã và bấm tìm */}
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Nhập mã số sinh viên hoặc mã công tác</label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="VD: 23211TT1111"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                    onKeyDown={(e) => { if (e.key === 'Enter') handleSearchUser(); }}
                  />
                </div>
                <Button onClick={handleSearchUser} disabled={searching}>
                  {searching ? "Đang tìm..." : "Tìm"}
                </Button>
              </div>
            </div>

            {/* Kết quả tìm kiếm */}
            <div className="border rounded-lg min-h-[80px]">
              {!foundUser ? (
                <div className="p-6 text-center text-gray-500">Nhập mã và bấm Tìm để hiển thị kết quả</div>
              ) : (
                (() => {
                  const alreadyAssigned = isUserAssignedToSession(foundUser.user_id);
                  return (
                    <div
                      onClick={() => handleUserSelect(foundUser)}
                      className={`p-3 transition-colors ${alreadyAssigned ? "bg-gray-50 cursor-not-allowed" : "cursor-pointer hover:bg-blue-50"} ${selectedUser?.user_id === foundUser.user_id ? "bg-blue-100" : ""}`}
                    >
                      <div className="flex items-center">
                        <img
                          src={foundUser.avatar_url || "/assets/no-image.svg"}
                          alt={foundUser.full_name || "User"}
                          className="w-10 h-10 mr-3 rounded-full object-cover"
                          onError={(e) => { e.target.src = "/assets/no-image.svg"; }}
                        />
                        <div className="flex-1">
                          <div className="font-medium">{foundUser.full_name}</div>
                          {foundUser.student_id && (<div className="text-xs text-gray-500">Mã SV: {foundUser.student_id}</div>)}
                        </div>
                        {alreadyAssigned ? (
                          <div className="text-gray-400 text-sm">Đã phân trong phiên</div>
                        ) : (
                          selectedUser?.user_id === foundUser.user_id && (
                            <div className="text-blue-600">
                              <UserCheck className="w-5 h-5" />
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  );
                })()
              )}
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsAssignModalOpen(false);
                setSelectedUser(null);
                setConflictWarning(null);
              }}
            >
              Hủy
            </Button>
            <Button
              onClick={handleAssignVolunteer}
              disabled={!selectedUser || conflictWarning || isUserAssignedToSession(selectedUser?.user_id)}
            >
              Phân công
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SessionVolunteers;
