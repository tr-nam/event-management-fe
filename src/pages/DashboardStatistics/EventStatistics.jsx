import React, { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileDown } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import API from '@/api/axios';
import TabEvent from "@/components/common/TabEvent";

const EventStatistics = () => {
    const { eventId } = useParams();
    const [summaryData, setSummaryData] = useState({ event_name: '', total_registrations: 0, total_attendees: 0, completion_rate: 0 });
    const [pieData, setPieData] = useState([]);
    const [barData, setBarData] = useState([]);
    const [loading, setLoading] = useState(true);
    const printRef = useRef();

    useEffect(() => {
        if (!eventId) return;

        const fetchData = async () => {
            setLoading(true);
            try {
                const [summaryRes, pieRes, barRes] = await Promise.all([
                    API.get(`/statistics/${eventId}/summary`),
                    API.get(`/statistics/${eventId}/participation-rate`),
                    API.get(`/statistics/${eventId}/over-time`),
                ]);
                setSummaryData(summaryRes.data);
                setPieData(pieRes.data);
                setBarData(barRes.data);
            } catch (error) {
                console.error("Failed to fetch statistics data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [eventId]);

    const handleExportPdf = () => {
        const input = printRef.current;
        // We hide the button before taking the screenshot
        const exportButton = input.querySelector('#export-pdf-button');
        exportButton.style.display = 'none';

        html2canvas(input, { scale: 2 }).then((canvas) => {
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const canvasWidth = canvas.width;
            const canvasHeight = canvas.height;
            const ratio = canvasWidth / canvasHeight;
            const pdfHeight = pdfWidth / ratio;
            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save(`statistics-${summaryData.event_name.replace(/ /g, '_')}.pdf`);
            
            // Show the button again after taking the screenshot
            exportButton.style.display = 'flex';
        });
    };

    const PIE_COLORS = ['#1E90FF', '#32CD32']; // Blue, Green

    if (loading) {
        return <div>Loading...</div>; // Or a spinner component
    }

    return (
        <div className="container mx-auto p-4 bg-gray-50">
            <TabEvent />
            <div ref={printRef}>
                <h1 className="text-2xl font-bold mb-4">Thống kê cho sự kiện: {summaryData.event_name}</h1>
                <div className="grid gap-4 md:grid-cols-4 lg:grid-cols-4 mb-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Số lượt đăng ký</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{summaryData.total_registrations?.toLocaleString() || '0'}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Số lượng tham gia</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{summaryData.total_attendees?.toLocaleString() || '0'}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">% Hoàn thành (Tham gia/Đăng ký)</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{summaryData.completion_rate}%</div>
                        </CardContent>
                    </Card>
                    <div id="export-pdf-button" className="flex items-center justify-center">
                        <Button onClick={handleExportPdf} className="w-full bg-red-600 hover:bg-red-700">
                            <FileDown className="mr-2 h-4 w-4" />
                            Xuất PDF
                        </Button>
                    </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4 mb-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Tỷ lệ tham gia</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ResponsiveContainer width="100%" height={300}>
                                <PieChart>
                                    <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} fill="#8884d8" label>
                                        {pieData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle>Thống kê theo thời gian</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={barData}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="name" />
                                    <YAxis />
                                    <Tooltip />
                                    <Legend />
                                    <Bar dataKey="registrations" fill="#1E90FF" name="Đăng ký" />
                                    <Bar dataKey="attendees" fill="#FFD700" name="Tham gia" />
                                    <Bar dataKey="completions" fill="#FF8C00" name="Hoàn thành" />
                                </BarChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default EventStatistics;
