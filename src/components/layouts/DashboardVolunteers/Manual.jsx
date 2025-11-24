import React from 'react'
import { useForm } from "react-hook-form"
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { toast } from 'react-toastify'
import { useCheckInManual, useCheckOutManual } from '@/hooks/useAttendance'

const Manual = ({ onClose }) => {
    const checkInMutation = useCheckInManual();
    const checkOutMutation = useCheckOutManual();

    const handleCheckIn = async (studentCode) => {
        checkInMutation.mutate(
            { student_code: studentCode },
            {
                onSuccess: () => {
                    toast.success("Check-In thành công!");
                    if (onClose) onClose();
                },
                onError: (err) => toast.error(err?.message || "Lỗi Check-In")
            }
        );
    }

    const handleCheckOut = async (studentCode) => {
        checkOutMutation.mutate(
            { student_code: studentCode },
            {
                onSuccess: () => {
                    toast.success("Check-Out thành công!");
                    if (onClose) onClose();
                },
                onError: (err) => toast.error(err?.message || "Lỗi Check-Out")
            }
        );
    }

    const form = useForm({
        defaultValues: {
            selectedType: "",
            studentCode: "",
        }
    })

    const onSubmit = (values) => {
        const trimmedStudentCode = values.studentCode.trim();
        if (values.selectedType === "check-in") {
            handleCheckIn(trimmedStudentCode);
        } else if (values.selectedType === "check-out") {
            handleCheckOut(trimmedStudentCode);
        }
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">

                {/* Chọn kiểu */}
                <FormField
                    control={form.control}
                    name="selectedType"
                    rules={{ required: "Vui lòng chọn kiểu điểm danh" }}
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Kiểu điểm danh</FormLabel>
                            <Select
                                onValueChange={field.onChange}
                                value={field.value}
                            >
                                <FormControl>
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Chọn kiểu" />
                                    </SelectTrigger>
                                </FormControl>

                                <SelectContent>
                                    <SelectGroup>
                                        <SelectLabel></SelectLabel>
                                        <SelectItem value="check-in">Check-In</SelectItem>
                                        <SelectItem value="check-out">Check-Out</SelectItem>
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                {/* Mã sinh viên */}
                <FormField
                    control={form.control}
                    name="studentCode"
                    rules={{
                        required: "Mã sinh viên không được để trống",
                        minLength: {
                            value: 5,
                            message: "Mã sinh viên phải có ít nhất 5 ký tự",
                        },
                        maxLength: {
                            value: 20,
                            message: "Không được vượt quá 20 ký tự",
                        },
                        pattern: {
                            value: /^[a-zA-Z0-9]+$/,
                            message: "Mã sinh viên không hợp lệ (chỉ chứa chữ và số)",
                        },
                    }}
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Mã sinh viên</FormLabel>
                            <FormControl>
                                <Input
                                    placeholder="Nhập mã sinh viên"
                                    {...field}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                {/* Nút submit */}
                <Button
                    type="submit"
                    className="w-full bg-blue-600 text-white hover:bg-blue-700 mt-4"
                >
                    Xác nhận
                </Button>

            </form>
        </Form>
    )
}

export default Manual
