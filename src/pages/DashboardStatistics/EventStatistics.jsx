import React, { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';

import {
    PieChart, Pie, Cell, ResponsiveContainer,
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from 'recharts';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileDown } from 'lucide-react';

import jsPDF from 'jspdf';
import domtoimage from "dom-to-image-more";

import API from '@/api/axios';
import TabEvent from "@/components/common/TabEvent";


export default function EventStatistics() {

    const { eventId } = useParams();

    const [summaryData, setSummaryData] = useState({
        event_name: '',
        total_registrations: 0,
        total_attendees: 0,
        completion_rate: 0
    });

    const [pieData, setPieData] = useState([]);
    const [barData, setBarData] = useState([]);
    const [loading, setLoading] = useState(true);

    const printRef = useRef();

    // FETCH
    useEffect(() => {
        if (!eventId) return;

        const fetchData = async () => {
            setLoading(true);
            try {
                const [summaryRes, pieRes, barRes] = await Promise.all([
                    API.get(`/statistics/${eventId}/summary`),
                    API.get(`/statistics/${eventId}/participation-rate`),
                    API.get(`/statistics/${eventId}/over-time`)
                ]);

                setSummaryData(summaryRes.data);
                setPieData(pieRes.data);
                setBarData(barRes.data);
            }
            catch (err) {
                console.error("Failed to load statistics:", err);
            }
            finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [eventId]);


    // EXPORT PDF (NO OKLCH ERROR)
    const handleExportPdf = async () => {
        const input = printRef.current;
        const exportButton = input.querySelector("#export-pdf-button");

        exportButton.style.display = "none";

        try {
            const dataUrl = await domtoimage.toPng(input, {
                quality: 1
            });

            const pdf = new jsPDF("p", "mm", "a4");
            const pdfWidth = pdf.internal.pageSize.getWidth();

            const img = new Image();
            img.src = dataUrl;

            img.onload = () => {
                const ratio = img.width / img.height;
                const pdfHeight = pdfWidth / ratio;

                pdf.addImage(dataUrl, "PNG", 0, 0, pdfWidth, pdfHeight);
                pdf.save(`statistics-${summaryData.event_name.replace(/ /g, "_")}.pdf`);

                exportButton.style.display = "flex";
            };
        }
        catch (e) {
            console.error("Export error:", e);
            exportButton.style.display = "flex";
        }
    };


    const PIE_COLORS = ["#1E90FF", "#32CD32"];

    if (loading) return <div className="p-4">Đang tải dữ liệu...</div>;


    return (
        <div className="container mx-auto p-4 bg-gray-50">

            <TabEvent />

            <div ref={printRef}>

                <h1 className="text-2xl font-bold mb-4">
                    Thống kê cho sự kiện: {summaryData.event_name}
                </h1>

                {/* SUMMARY CARDS */}
                <div className="grid gap-4 md:grid-cols-4 mb-4">

                    <Card>
                        <CardHeader>
                            <CardTitle>Số lượt đăng ký</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {summaryData.total_registrations.toLocaleString()}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Số lượng tham gia</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {summaryData.total_attendees.toLocaleString()}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>% Hoàn thành</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {summaryData.completion_rate}%
                            </div>
                        </CardContent>
                    </Card>

                    {/* EXPORT PDF */}
                    <div id="export-pdf-button" className="flex items-center justify-center">
                        <Button
                            onClick={handleExportPdf}
                            className="w-full bg-red-600 hover:bg-red-700"
                        >
                            <FileDown className="mr-2 h-4 w-4" />
                            Xuất PDF
                        </Button>
                    </div>
                </div>


                {/* CHARTS */}
                <div className="grid md:grid-cols-2 gap-4 mb-4">

                    <Card>
                        <CardHeader><CardTitle>Tỷ lệ tham gia</CardTitle></CardHeader>
                        <CardContent>
                            <ResponsiveContainer width="100%" height={300}>
                                <PieChart>
                                    <Pie
                                        data={pieData}
                                        dataKey="value"
                                        nameKey="name"
                                        outerRadius={100}
                                        label
                                    >
                                        {pieData.map((_, i) => (
                                            <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader><CardTitle>Thống kê theo thời gian</CardTitle></CardHeader>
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
}
