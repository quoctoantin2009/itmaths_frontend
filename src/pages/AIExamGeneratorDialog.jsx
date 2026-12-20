import React, { useState, useEffect, useMemo } from 'react';
import axiosClient from '../services/axiosClient';
import RichMathContent from './MathVisuals';

import {
    Dialog, DialogTitle, DialogContent, DialogActions,
    Button, Box, Typography, Stepper, Step, StepLabel,
    Grid, TextField, MenuItem, Table, TableBody, TableCell,
    TableContainer, TableHead, TableRow, Paper, Switch,
    FormControlLabel, Chip, Alert, CircularProgress,
    IconButton, Divider, Collapse, Radio, Checkbox,
    Tooltip, Stack, ToggleButton, ToggleButtonGroup
} from '@mui/material';

import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import CheckIcon from '@mui/icons-material/Check';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import AddIcon from '@mui/icons-material/Add';
import SaveIcon from '@mui/icons-material/Save';
import DownloadIcon from '@mui/icons-material/Download';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import CloseIcon from '@mui/icons-material/Close';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';

const MAX_QUESTIONS_PER_RUN = 22;
const MAX_QUESTIONS_PER_BATCH = 12;

const GRADES = [
    { value: 12, label: 'Toán 12' },
    { value: 11, label: 'Toán 11' },
    { value: 10, label: 'Toán 10' },
    { value: 9, label: 'Toán 9' },
    { value: 8, label: 'Toán 8' },
    { value: 7, label: 'Toán 7' },
    { value: 6, label: 'Toán 6' },
];

const DEFAULT_TOPICS_BY_GRADE = {
    12: [
        'Ứng dụng đạo hàm để khảo sát và vẽ đồ thị hàm số',
        'Vectơ và hệ trục tọa độ trong không gian',
        'Các số đặc trưng đo mức độ phân tán của mẫu số liệu ghép nhóm',
        'Nguyên hàm và Tích phân',
        'Phương trình mặt phẳng, đường thẳng và mặt cầu trong không gian (Oxyz)',
        'Xác suất có điều kiện và Công thức Bayes',
    ],
    11: [
        'Hàm số lượng giác và Phương trình lượng giác',
        'Dãy số, Cấp số cộng và Cấp số nhân',
        'Các số đặc trưng đo xu thế trung tâm của mẫu số liệu ghép nhóm',
        'Quan hệ song song trong không gian',
        'Giới hạn và Hàm số liên tục',
        'Hàm số mũ và Hàm số lôgarit',
        'Quan hệ vuông góc trong không gian',
        'Các quy tắc tính xác suất',
        'Đạo hàm',
    ],
    10: [
        'Mệnh đề và Tập hợp',
        'Bất phương trình và Hệ bất phương trình bậc nhất hai ẩn',
        'Hệ thức lượng trong tam giác',
        'Vectơ trong mặt phẳng',
        'Các số đặc trưng của mẫu số liệu không ghép nhóm',
        'Hàm số, Đồ thị và Ứng dụng (Hàm số bậc hai)',
        'Phương pháp tọa độ trong mặt phẳng (Oxy)',
        'Đại số tổ hợp (Hoán vị, Chỉnh hợp, Tổ hợp, Nhị thức Newton)',
        'Tính xác suất theo định nghĩa cổ điển',
    ],
    9: [
        'Phương trình và Hệ hai phương trình bậc nhất hai ẩn',
        'Phương trình và Bất phương trình bậc nhất một ẩn',
        'Căn bậc hai và Căn bậc ba',
        'Hệ thức lượng trong tam giác vuông',
        'Đường tròn',
        'Hàm số y = ax^2 và Phương trình bậc hai một ẩn',
        'Tần số và Tần số tương đối',
        'Xác suất của biến cố trong một số mô hình xác suất đơn giản',
        'Đường tròn ngoại tiếp và Đường tròn nội tiếp',
        'Hình trụ, Hình nón và Hình cầu',
    ],
    8: [
        'Đa thức và Hằng đẳng thức đáng nhớ',
        'Tứ giác',
        'Định lí Thalès trong tam giác',
        'Dữ liệu và Biểu đồ',
        'Phân thức đại số',
        'Phương trình bậc nhất và Hàm số bậc nhất',
        'Tam giác đồng dạng',
        'Hình chóp tam giác đều và Hình chóp tứ giác đều',
    ],
    7: [
        'Số hữu tỉ và Số thực',
        'Góc và Đường thẳng song song',
        'Tam giác bằng nhau',
        'Thu thập và Biểu diễn dữ liệu',
        'Tỉ lệ thức và Đại lượng tỉ lệ',
        'Biểu thức đại số và Đa thức một biến',
        'Làm quen với biến cố và Xác suất của biến cố',
        'Quan hệ giữa các yếu tố trong một tam giác',
    ],
    6: [
        'Tập hợp các số tự nhiên và Tính chia hết',
        'Số nguyên',
        'Các hình phẳng trong thực tiễn và Tính đối xứng',
        'Phân số và Số thập phân',
        'Những hình hình học cơ bản',
        'Dữ liệu và Xác suất thực nghiệm',
    ],
};

const INITIAL_MATRIX = {
    MCQ: { NB: 2, TH: 2, VD: 0 },
    TF: { NB: 0, TH: 1, VD: 1 },
    SHORT: { NB: 0, TH: 1, VD: 1 },
};

const DEFAULT_SCORING = {
    mcq_point: 0.5,
    tf_mode: 'moet',
    tf_item_point: 0.25,
    short_point: 0.5,
};

const TYPE_META = {
    MCQ: { label: 'Phần I - Trắc nghiệm', short: 'MCQ', color: 'primary' },
    TF: { label: 'Phần II - Đúng/Sai', short: 'Đúng/Sai', color: 'secondary' },
    SHORT: { label: 'Phần III - Trả lời ngắn', short: 'Trả lời ngắn', color: 'warning' },
};

const LEVEL_META = {
    NB: { label: 'Nhận biết', color: 'success' },
    TH: { label: 'Thông hiểu', color: 'info' },
    VD: { label: 'Vận dụng', color: 'error' },
};

// Chia ma trận và phân bổ chuyên đề thành các đợt nhỏ (<= 12 câu/đợt)
const splitWorkIntoBatches = (matrix, topicItems, maxPerBatch = MAX_QUESTIONS_PER_BATCH) => {
    const emptyMatrix = () => ({
        MCQ: { NB: 0, TH: 0, VD: 0 },
        TF: { NB: 0, TH: 0, VD: 0 },
        SHORT: { NB: 0, TH: 0, VD: 0 },
    });

    const matrixBatches = [];
    let current = emptyMatrix();
    let currentCount = 0;

    for (const type of ['MCQ', 'TF', 'SHORT']) {
        for (const lvl of ['NB', 'TH', 'VD']) {
            let remaining = Number(matrix[type]?.[lvl]) || 0;
            while (remaining > 0) {
                const space = maxPerBatch - currentCount;
                const take = Math.min(remaining, space);
                current[type][lvl] += take;
                currentCount += take;
                remaining -= take;

                if (currentCount >= maxPerBatch) {
                    matrixBatches.push({ matrix: current, total: currentCount });
                    current = emptyMatrix();
                    currentCount = 0;
                }
            }
        }
    }
    if (currentCount > 0) {
        matrixBatches.push({ matrix: current, total: currentCount });
    }

    const topicQueue = topicItems
        .map((t) => ({ topic: t.title, remaining: Number(t.count) || 0 }))
        .filter((t) => t.topic && t.remaining > 0);

    return matrixBatches.map((b) => {
        let need = b.total;
        const allocations = [];
        for (const t of topicQueue) {
            if (need <= 0) break;
            if (t.remaining <= 0) continue;
            const take = Math.min(need, t.remaining);
            allocations.push({ topic: t.topic, count: take });
            t.remaining -= take;
            need -= take;
        }
        return {
            matrix: b.matrix,
            topic_allocations: allocations,
        };
    });
};

const buildLatexSource = (title, questions) => {
    const stripWebTags = (str) =>
        String(str || '')
            .replace(/\[GEO\][\s\S]*?\[\/GEO\]\s*/g, '')
            .trim();

    const lines = [
        `% ==================================================`,
        `% ${title || 'DE THI TOAN - ITMATHS AI'}`,
        `% ==================================================`,
        '',
    ];

    questions.forEach((q, idx) => {
        lines.push(`% Câu ${idx + 1} [${q.question_type} - ${q.level || 'TH'}]`);
        lines.push(`\\begin{ex}`);
        lines.push(stripWebTags(q.content));

        if (q.question_type === 'MCQ' && Array.isArray(q.choices)) {
            lines.push(`\\choice`);
            q.choices.forEach((c) => {
                lines.push(`{${c.is_correct ? '\\True ' : ''}${c.content || ''}}`);
            });
        } else if (q.question_type === 'TF' && Array.isArray(q.choices)) {
            lines.push(`\\choiceTF`);
            q.choices.forEach((c) => {
                lines.push(`{${c.is_correct ? '\\True ' : ''}${c.content || ''}}`);
            });
        } else if (q.question_type === 'SHORT') {
            const ans = q.short_answer_correct !== null && q.short_answer_correct !== undefined
                ? String(q.short_answer_correct).replace('.', ',')
                : '';
            lines.push(`\\shortans{${ans}}`);
        }

        const cleanSolution = stripWebTags(q.solution);
        if (cleanSolution || q.tikz_code) {
            lines.push(`\\loigiai{`);
            if (q.tikz_code) {
                lines.push(q.tikz_code.trim());
            }
            if (cleanSolution) {
                lines.push(cleanSolution);
            }
            lines.push(`}`);
        }
        lines.push(`\\end{ex}`);
        lines.push('');
    });

    return lines.join('\n');
};

const AIExamGeneratorDialog = ({
    open,
    onClose,
    folders = [],
    defaultFolderId = null,
    onSaved,
    showToast,
}) => {
    const [activeStep, setActiveStep] = useState(0);
    const [appendMode, setAppendMode] = useState(false);
    const [sourceMode, setSourceMode] = useState('matrix'); // 'matrix' | 'file'
    const [uploadedFile, setUploadedFile] = useState(null);

    // Bước 1: Cấu hình Khối lớp, 2 chế độ chọn Chuyên đề & Ma trận
    const [grade, setGrade] = useState(12);
    const [topicsList, setTopicsList] = useState([]);
    const [loadingTopics, setLoadingTopics] = useState(false);
    const [topicMode, setTopicMode] = useState('preset'); // 'preset' | 'custom'
    const [selectedTopicId, setSelectedTopicId] = useState('');
    const [customTopicText, setCustomTopicText] = useState('');
    const [topicCountInput, setTopicCountInput] = useState(4);
    const [selectedTopics, setSelectedTopics] = useState([]); // [{ id, title, count }]
    const [matrix, setMatrix] = useState(INITIAL_MATRIX);
    const [realWorldContext, setRealWorldContext] = useState(true);
    const [customNote, setCustomNote] = useState('');

    // Bước 2: Bản nháp đề thi & Thang điểm
    const [examTitle, setExamTitle] = useState('');
    const [duration, setDuration] = useState(45);
    const [targetFolderId, setTargetFolderId] = useState(defaultFolderId || '');
    const [scoringConfig, setScoringConfig] = useState(DEFAULT_SCORING);
    const [draftQuestions, setDraftQuestions] = useState([]);
    const [editingIdx, setEditingIdx] = useState(null);
    const [openSolutions, setOpenSolutions] = useState({});

    // Trạng thái gọi API
    const [generating, setGenerating] = useState(false);
    const [progressText, setProgressText] = useState('');
    const [saving, setSaving] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    useEffect(() => {
        if (open) {
            setTargetFolderId(defaultFolderId || '');
            setErrorMsg('');
        }
    }, [open, defaultFolderId]);

    useEffect(() => {
        if (!open) return;
        let cancelled = false;
        setLoadingTopics(true);

        const fallbackList = (DEFAULT_TOPICS_BY_GRADE[grade] || []).map((title, idx) => ({
            id: `preset-${grade}-${idx}`,
            title,
            isPreset: true,
        }));

        axiosClient
            .get(`/topics/?grade=${grade}`)
            .then((res) => {
                if (cancelled) return;
                const list = Array.isArray(res.data) ? res.data : (res.data?.results || []);
                setTopicsList(list.length > 0 ? list : fallbackList);
            })
            .catch(() => {
                if (!cancelled) setTopicsList(fallbackList);
            })
            .finally(() => {
                if (!cancelled) setLoadingTopics(false);
            });
        return () => {
            cancelled = true;
        };
    }, [grade, open]);

    const totalSelected = useMemo(() => {
        return ['MCQ', 'TF', 'SHORT'].reduce((sum, type) => {
            const row = matrix[type];
            return sum + (Number(row.NB) || 0) + (Number(row.TH) || 0) + (Number(row.VD) || 0);
        }, 0);
    }, [matrix]);

    const totalTopicQuestions = useMemo(() => {
        return selectedTopics.reduce((sum, t) => sum + (Number(t.count) || 0), 0);
    }, [selectedTopics]);

    const scoreSummary = useMemo(() => {
        let mcqCount = 0;
        let tfCount = 0;
        let shortCount = 0;
        draftQuestions.forEach((q) => {
            if (q.question_type === 'MCQ') mcqCount += 1;
            else if (q.question_type === 'TF') tfCount += 1;
            else if (q.question_type === 'SHORT') shortCount += 1;
        });

        const mcqPt = Math.max(0, parseFloat(scoringConfig.mcq_point) || 0);
        const shortPt = Math.max(0, parseFloat(scoringConfig.short_point) || 0);
        const tfMaxPerQ = scoringConfig.tf_mode === 'linear'
            ? Math.max(0, parseFloat(scoringConfig.tf_item_point) || 0) * 4
            : 1.0;

        const total = Number((mcqCount * mcqPt + tfCount * tfMaxPerQ + shortCount * shortPt).toFixed(2));
        return { mcqCount, tfCount, shortCount, total };
    }, [draftQuestions, scoringConfig]);

    // Thêm chuyên đề vào danh sách đã chọn (từ chế độ Có sẵn hoặc Tự gõ)
    const handleAddCurrentTopic = () => {
        let title = '';
        let topicId = null;

        if (topicMode === 'preset') {
            const found = topicsList.find((t) => String(t.id) === String(selectedTopicId));
            if (!found) return;
            title = found.title;
            topicId = found.id;
        } else {
            title = customTopicText.trim();
            if (!title) return;
        }

        const countVal = Math.max(1, Math.min(MAX_QUESTIONS_PER_RUN, parseInt(topicCountInput, 10) || 1));

        setSelectedTopics((prev) => {
            const existingIdx = prev.findIndex((t) => t.title.toLowerCase() === title.toLowerCase());
            if (existingIdx >= 0) {
                return prev.map((t, i) => (i === existingIdx ? { ...t, count: countVal } : t));
            }
            return [...prev, { id: topicId, title, count: countVal }];
        });

        if (topicMode === 'preset') setSelectedTopicId('');
        else setCustomTopicText('');

        const nextRemaining = Math.max(1, totalSelected - (totalTopicQuestions + countVal));
        setTopicCountInput(nextRemaining);
    };

    const handleTopicCountChange = (idx, rawValue) => {
        const val = Math.max(1, Math.min(MAX_QUESTIONS_PER_RUN, parseInt(rawValue, 10) || 1));
        setSelectedTopics((prev) =>
            prev.map((t, i) => (i === idx ? { ...t, count: val } : t))
        );
    };

    const handleRemoveTopic = (idx) => {
        setSelectedTopics((prev) => prev.filter((_, i) => i !== idx));
    };

    const handleMatrixChange = (type, level, rawValue) => {
        const val = Math.max(0, Math.min(MAX_QUESTIONS_PER_RUN, parseInt(rawValue, 10) || 0));
        setMatrix((prev) => ({
            ...prev,
            [type]: { ...prev[type], [level]: val },
        }));
    };

    const applyPreset = (presetName) => {
        let newTotal = 6;
        if (presetName === '15p') {
            setMatrix({
                MCQ: { NB: 2, TH: 2, VD: 0 },
                TF: { NB: 0, TH: 1, VD: 0 },
                SHORT: { NB: 0, TH: 1, VD: 0 },
            });
            setDuration(15);
            setScoringConfig({ mcq_point: 0.5, tf_mode: 'moet', tf_item_point: 0.25, short_point: 0.5 });
            newTotal = 6;
        } else if (presetName === '45p') {
            setMatrix({
                MCQ: { NB: 3, TH: 3, VD: 0 },
                TF: { NB: 0, TH: 1, VD: 1 },
                SHORT: { NB: 0, TH: 2, VD: 2 },
            });
            setDuration(45);
            setScoringConfig({ mcq_point: 0.5, tf_mode: 'moet', tf_item_point: 0.25, short_point: 0.5 });
            newTotal = 12;
        } else if (presetName === 'gdpt2018') {
            setMatrix({
                MCQ: { NB: 6, TH: 4, VD: 2 },
                TF: { NB: 0, TH: 2, VD: 2 },
                SHORT: { NB: 0, TH: 2, VD: 4 },
            });
            setDuration(90);
            setScoringConfig({ mcq_point: 0.25, tf_mode: 'moet', tf_item_point: 0.25, short_point: 0.5 });
            newTotal = 22;
        } else if (presetName === 'tf_short') {
            setMatrix({
                MCQ: { NB: 0, TH: 0, VD: 0 },
                TF: { NB: 0, TH: 2, VD: 2 },
                SHORT: { NB: 0, TH: 2, VD: 2 },
            });
            setDuration(45);
            setScoringConfig({ mcq_point: 0.5, tf_mode: 'moet', tf_item_point: 0.25, short_point: 0.5 });
            newTotal = 8;
        }

        if (selectedTopics.length === 1) {
            setSelectedTopics((prev) => [{ ...prev[0], count: newTotal }]);
        } else if (selectedTopics.length === 0) {
            setTopicCountInput(newTotal);
        }
    };

    const handleGenerate = async () => {
        setErrorMsg('');

        let effectiveTopics = [...selectedTopics];
        if (effectiveTopics.length === 0) {
            if (topicMode === 'preset' && selectedTopicId) {
                const found = topicsList.find((t) => String(t.id) === String(selectedTopicId));
                if (found) {
                    effectiveTopics = [{ id: found.id, title: found.title, count: totalSelected }];
                    setSelectedTopics(effectiveTopics);
                }
            } else if (topicMode === 'custom' && customTopicText.trim()) {
                effectiveTopics = [{ id: null, title: customTopicText.trim(), count: totalSelected }];
                setSelectedTopics(effectiveTopics);
                setCustomTopicText('');
            }
        }

        if (effectiveTopics.length === 0) {
            setErrorMsg('Vui lòng chọn chuyên đề có sẵn hoặc gõ tên bài học rồi bấm "Thêm".');
            return;
        }
        if (totalSelected < 1 || totalSelected > MAX_QUESTIONS_PER_RUN) {
            setErrorMsg(`Mỗi lượt tạo cần chọn từ 1 đến ${MAX_QUESTIONS_PER_RUN} câu.`);
            return;
        }

        const effectiveTopicSum = effectiveTopics.reduce((s, t) => s + (Number(t.count) || 0), 0);
        if (effectiveTopicSum !== totalSelected) {
            setErrorMsg(
                `Tổng số câu theo chuyên đề (${effectiveTopicSum} câu) chưa khớp với Tổng số câu trong Ma trận (${totalSelected} câu). Vui lòng điều chỉnh cho bằng nhau.`
            );
            return;
        }

        const batches = splitWorkIntoBatches(matrix, effectiveTopics, MAX_QUESTIONS_PER_BATCH);
        const combinedTopicName = effectiveTopics.map((t) => t.title).join(', ');

        setGenerating(true);
        setProgressText('');

        try {
            const allNewQuestions = [];
            let suggestedTitle = '';

            for (let i = 0; i < batches.length; i++) {
                if (batches.length > 1) {
                    setProgressText(`Đang tạo đợt ${i + 1}/${batches.length} để đảm bảo tốc độ và độ chính xác...`);
                } else {
                    setProgressText(`AI đang biên soạn ${totalSelected} câu hỏi kèm lời giải chi tiết...`);
                }

                const res = await axiosClient.post(
                    '/ai/generate-exam-draft/',
                    {
                        grade,
                        topic_name: combinedTopicName,
                        topic_allocations: batches[i].topic_allocations,
                        real_world_context: realWorldContext,
                        custom_note: customNote.trim(),
                        matrix: batches[i].matrix,
                    },
                    { timeout: 90000 }
                );

                const batchQuestions = res.data?.questions || [];
                allNewQuestions.push(...batchQuestions);
                if (!suggestedTitle && res.data?.suggested_title) {
                    suggestedTitle = res.data.suggested_title;
                }
            }

            if (allNewQuestions.length === 0) {
                setErrorMsg('AI chưa trả về câu hỏi hợp lệ. Bạn vui lòng thử lại.');
                return;
            }

            if (appendMode) {
                setDraftQuestions((prev) => [...prev, ...allNewQuestions]);
                if (showToast) showToast(`Đã sinh thêm ${allNewQuestions.length} câu hỏi vào bản nháp!`, 'success');
            } else {
                setDraftQuestions(allNewQuestions);
                setExamTitle(suggestedTitle || `Đề ôn tập Toán ${grade}`);
                setOpenSolutions({});
                setEditingIdx(null);
            }

            setAppendMode(false);
            setActiveStep(1);
        } catch (err) {
            const msg =
                err.response?.data?.error ||
                (err.code === 'ECONNABORTED'
                    ? 'AI xử lý quá lâu. Vui lòng thử bấm tạo lại.'
                    : 'Không thể kết nối AI tạo đề. Vui lòng thử lại.');
            setErrorMsg(msg);
        } finally {
            setGenerating(false);
            setProgressText('');
        }
    };

    const handleParseFromFile = async () => {
        setErrorMsg('');
        if (!uploadedFile) {
            setErrorMsg('Vui lòng chọn tệp PDF, Word (.docx) hoặc Ảnh chụp đề thi.');
            return;
        }
        setGenerating(true);
        setProgressText('AI đang đọc đề từ tệp, chuyển sang LaTeX, tự giải bài và vẽ hình TikZ...');
        try {
            const formData = new FormData();
            formData.append('file', uploadedFile);
            if (customNote.trim()) formData.append('custom_note', customNote.trim());

            const res = await axiosClient.post('/ai/parse-exam-file/', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
                timeout: 120000,
            });

            const parsedQuestions = res.data?.questions || [];
            if (parsedQuestions.length === 0) {
                setErrorMsg('AI không trích xuất được câu hỏi nào từ tệp này.');
                return;
            }

            if (appendMode) {
                setDraftQuestions((prev) => [...prev, ...parsedQuestions]);
                if (showToast) showToast(`Đã nhập thêm ${parsedQuestions.length} câu từ tệp!`, 'success');
            } else {
                setDraftQuestions(parsedQuestions);
                setExamTitle(res.data?.suggested_title || uploadedFile.name.replace(/\.[^/.]+$/, ''));
                setOpenSolutions({});
                setEditingIdx(null);
            }
            setAppendMode(false);
            setActiveStep(1);
        } catch (err) {
            setErrorMsg(err.response?.data?.error || 'Lỗi khi AI đọc tệp đề thi. Vui lòng thử lại.');
        } finally {
            setGenerating(false);
            setProgressText('');
        }
    };

    const handleSaveExam = async () => {
        setErrorMsg('');
        if (!examTitle.trim()) {
            setErrorMsg('Vui lòng nhập tên đề thi trước khi lưu.');
            return;
        }
        if (draftQuestions.length === 0) {
            setErrorMsg('Bản nháp chưa có câu hỏi nào.');
            return;
        }

        const rawPrimaryId = selectedTopics.length === 1 ? selectedTopics[0].id : null;
        const primaryTopicId = typeof rawPrimaryId === 'number' ? rawPrimaryId : null;
        const topicSummary = selectedTopics.map((t) => t.title).join(', ');
        const examDescription =
            sourceMode === 'file'
                ? 'Nhập từ tệp giáo viên, chuẩn hóa LaTeX & bổ sung lời giải bằng AI'
                : `Biên soạn bằng AI (Toán ${grade}${topicSummary ? ` - ${topicSummary}` : ''})`;

        setSaving(true);
        try {
            const res = await axiosClient.post('/ai/save-exam-draft/', {
                title: examTitle.trim(),
                description: examDescription,
                duration: Number(duration) || 45,
                folder_id: targetFolderId || null,
                topic_id: primaryTopicId,
                scoring_config: {
                    mcq_point: Math.max(0, parseFloat(scoringConfig.mcq_point) || 0.5),
                    tf_mode: scoringConfig.tf_mode,
                    tf_item_point: Math.max(0, parseFloat(scoringConfig.tf_item_point) || 0.25),
                    short_point: Math.max(0, parseFloat(scoringConfig.short_point) || 0.5),
                },
                questions: draftQuestions,
            });

            if (showToast) {
                showToast(res.data?.message || 'Đã lưu đề vào Kho đề cá nhân!', 'success');
            }
            if (onSaved) {
                onSaved(res.data, targetFolderId || null);
            }
            handleResetAndClose();
        } catch (err) {
            setErrorMsg(err.response?.data?.error || 'Lỗi khi lưu đề thi vào hệ thống.');
        } finally {
            setSaving(false);
        }
    };

    const handleExportTex = () => {
        const texContent = buildLatexSource(examTitle, draftQuestions);
        const blob = new Blob([texContent], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${(examTitle || 'de_toan_ai').replace(/[^\p{L}\p{N}_-]+/gu, '_')}.tex`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        if (showToast) showToast('Đã tải xuống tệp LaTeX (.tex)!', 'info');
    };

    const handleResetAndClose = () => {
        setActiveStep(0);
        setAppendMode(false);
        setUploadedFile(null);
        setDraftQuestions([]);
        setEditingIdx(null);
        setErrorMsg('');
        setProgressText('');
        onClose();
    };

    const updateQuestion = (qIdx, patch) => {
        setDraftQuestions((prev) =>
            prev.map((q, i) => (i === qIdx ? { ...q, ...patch } : q))
        );
    };

    const updateChoiceContent = (qIdx, cIdx, value) => {
        setDraftQuestions((prev) =>
            prev.map((q, i) => {
                if (i !== qIdx) return q;
                const choices = q.choices.map((c, j) => (j === cIdx ? { ...c, content: value } : c));
                return { ...q, choices };
            })
        );
    };

    const toggleChoiceCorrect = (qIdx, cIdx) => {
        setDraftQuestions((prev) =>
            prev.map((q, i) => {
                if (i !== qIdx) return q;
                const choices = q.choices.map((c, j) => {
                    if (q.question_type === 'MCQ') {
                        return { ...c, is_correct: j === cIdx };
                    }
                    return j === cIdx ? { ...c, is_correct: !c.is_correct } : c;
                });
                return { ...q, choices };
            })
        );
    };

    const removeQuestion = (qIdx) => {
        setDraftQuestions((prev) => prev.filter((_, i) => i !== qIdx));
        if (editingIdx === qIdx) setEditingIdx(null);
    };

    const canAddTopic =
        topicMode === 'preset' ? Boolean(selectedTopicId) : Boolean(customTopicText.trim());

    return (
        <Dialog
            open={open}
            onClose={generating || saving ? undefined : handleResetAndClose}
            maxWidth="md"
            fullWidth
            PaperProps={{ sx: { borderRadius: 3, minHeight: '75vh' } }}
        >
            <DialogTitle
                sx={{
                    bgcolor: '#673ab7',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    py: 1.5,
                }}
            >
                <Box display="flex" alignItems="center" gap={1}>
                    <AutoAwesomeIcon sx={{ color: '#ffca28' }} />
                    <Typography variant="h6" fontWeight="bold">
                        Tạo Đề Thi Toán Bằng AI Theo Ma Trận / File
                    </Typography>
                </Box>
                <IconButton
                    size="small"
                    onClick={handleResetAndClose}
                    disabled={generating || saving}
                    sx={{ color: 'white' }}
                >
                    <CloseIcon />
                </IconButton>
            </DialogTitle>

            <Box sx={{ px: 3, pt: 2, pb: 1, bgcolor: '#faf8ff', borderBottom: '1px solid #ede7f6' }}>
                <Stepper activeStep={activeStep}>
                    <Step>
                        <StepLabel>1. Chọn Nguồn đề (Ma trận AI hoặc File)</StepLabel>
                    </Step>
                    <Step>
                        <StepLabel>2. Duyệt công thức, Thang điểm & Lưu kho</StepLabel>
                    </Step>
                </Stepper>
            </Box>

            <DialogContent dividers sx={{ bgcolor: '#fafafa' }}>
                {errorMsg && (
                    <Alert severity="error" sx={{ mb: 2 }} onClose={() => setErrorMsg('')}>
                        {errorMsg}
                    </Alert>
                )}

                {/* ==================== BƯỚC 1: CHỌN NGUỒN ĐỀ ==================== */}
                {activeStep === 0 && (
                    <Box display="flex" flexDirection="column" gap={2}>
                        {appendMode && (
                            <Alert
                                severity="info"
                                action={
                                    <Button
                                        size="small"
                                        color="inherit"
                                        startIcon={<ArrowBackIcon />}
                                        onClick={() => {
                                            setAppendMode(false);
                                            setActiveStep(1);
                                        }}
                                    >
                                        Quay lại bản nháp ({draftQuestions.length} câu)
                                    </Button>
                                }
                            >
                                Đang ở chế độ <b>Sinh thêm câu</b>. Các câu AI tạo ở lượt này sẽ được nối tiếp vào bản nháp hiện tại.
                            </Alert>
                        )}

                        {/* Thanh chuyển đổi 2 chế độ: Tạo theo Ma trận AI vs Nhập từ File giáo viên */}
                        <ToggleButtonGroup
                            fullWidth
                            exclusive
                            color="secondary"
                            value={sourceMode}
                            onChange={(_, val) => {
                                if (val) {
                                    setSourceMode(val);
                                    setErrorMsg('');
                                }
                            }}
                            sx={{ bgcolor: 'white' }}
                        >
                            <ToggleButton value="matrix" sx={{ fontWeight: 'bold', textTransform: 'none', py: 1 }}>
                                ✨ Tạo đề mới theo Ma trận AI
                            </ToggleButton>
                            <ToggleButton value="file" sx={{ fontWeight: 'bold', textTransform: 'none', py: 1 }}>
                                📄 Nhập đề từ File (PDF / Word / Ảnh chụp)
                            </ToggleButton>
                        </ToggleButtonGroup>

                        {sourceMode === 'matrix' ? (
                            <>
                                {/* Khung chọn Khối lớp + 2 chế độ chọn Chuyên đề */}
                                <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: 'white' }}>
                                    <Box
                                        sx={{
                                            display: 'flex',
                                            flexDirection: { xs: 'column', sm: 'row' },
                                            gap: 1.5,
                                            alignItems: { xs: 'stretch', sm: 'center' },
                                            justifyContent: 'space-between',
                                            mb: 1.5,
                                        }}
                                    >
                                        <TextField
                                            select
                                            size="small"
                                            label="Khối lớp"
                                            value={grade}
                                            onChange={(e) => {
                                                setGrade(Number(e.target.value));
                                                setSelectedTopics([]);
                                                setSelectedTopicId('');
                                                setCustomTopicText('');
                                            }}
                                            sx={{ width: { xs: '100%', sm: 150 }, flexShrink: 0 }}
                                        >
                                            {GRADES.map((g) => (
                                                <MenuItem key={g.value} value={g.value}>
                                                    {g.label}
                                                </MenuItem>
                                            ))}
                                        </TextField>

                                        <ToggleButtonGroup
                                            size="small"
                                            color="primary"
                                            exclusive
                                            value={topicMode}
                                            onChange={(_, val) => {
                                                if (val) setTopicMode(val);
                                            }}
                                        >
                                            <ToggleButton value="preset" sx={{ textTransform: 'none', fontWeight: 'bold', px: 2 }}>
                                                Chọn chuyên đề có sẵn ({topicsList.length})
                                            </ToggleButton>
                                            <ToggleButton value="custom" sx={{ textTransform: 'none', fontWeight: 'bold', px: 2 }}>
                                                Gõ tên bài học bất kỳ
                                            </ToggleButton>
                                        </ToggleButtonGroup>
                                    </Box>

                                    <Box
                                        sx={{
                                            display: 'flex',
                                            flexDirection: { xs: 'column', sm: 'row' },
                                            gap: 1.5,
                                            width: '100%',
                                            alignItems: { xs: 'stretch', sm: 'center' },
                                        }}
                                    >
                                        {topicMode === 'preset' ? (
                                            <TextField
                                                select
                                                fullWidth
                                                size="small"
                                                label="Danh sách chuyên đề có sẵn"
                                                value={selectedTopicId}
                                                onChange={(e) => setSelectedTopicId(e.target.value)}
                                                disabled={loadingTopics}
                                                sx={{ flex: 1 }}
                                            >
                                                {loadingTopics ? (
                                                    <MenuItem value="" disabled>
                                                        Đang tải danh sách chuyên đề...
                                                    </MenuItem>
                                                ) : topicsList.length === 0 ? (
                                                    <MenuItem value="" disabled>
                                                        Chưa có chuyên đề sẵn cho Toán {grade} (hãy chuyển sang "Gõ tên bài học bất kỳ")
                                                    </MenuItem>
                                                ) : (
                                                    topicsList.map((t) => (
                                                        <MenuItem key={t.id} value={t.id}>
                                                            {t.title}
                                                        </MenuItem>
                                                    ))
                                                )}
                                            </TextField>
                                        ) : (
                                            <TextField
                                                fullWidth
                                                size="small"
                                                label="Nhập tên bài học / chủ đề bất kỳ"
                                                placeholder="VD: Nguyên hàm và tích phân, Phương trình mặt phẳng Oxyz..."
                                                value={customTopicText}
                                                onChange={(e) => setCustomTopicText(e.target.value)}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter' && customTopicText.trim()) {
                                                        e.preventDefault();
                                                        handleAddCurrentTopic();
                                                    }
                                                }}
                                                sx={{ flex: 1 }}
                                            />
                                        )}

                                        <TextField
                                            type="number"
                                            size="small"
                                            label="Số câu"
                                            value={topicCountInput}
                                            onChange={(e) =>
                                                setTopicCountInput(
                                                    Math.max(1, Math.min(MAX_QUESTIONS_PER_RUN, parseInt(e.target.value, 10) || 1))
                                                )
                                            }
                                            inputProps={{ min: 1, max: MAX_QUESTIONS_PER_RUN, style: { textAlign: 'center' } }}
                                            sx={{ width: { xs: '100%', sm: 95 }, flexShrink: 0 }}
                                        />

                                        <Button
                                            variant="contained"
                                            color="primary"
                                            startIcon={<AddIcon />}
                                            onClick={handleAddCurrentTopic}
                                            disabled={!canAddTopic}
                                            sx={{ flexShrink: 0, height: 40, px: 2.5 }}
                                        >
                                            Thêm
                                        </Button>
                                    </Box>
                                </Paper>

                                {/* Danh sách các chuyên đề đã chọn + số câu tương ứng */}
                                {selectedTopics.length > 0 && (
                                    <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2, bgcolor: '#f8f5ff', borderColor: '#d1c4e9' }}>
                                        <Box display="flex" justifyContent="space-between" alignItems="center" mb={1} flexWrap="wrap" gap={1}>
                                            <Typography variant="body2" fontWeight="bold" color="primary">
                                                Các chuyên đề đã chọn ({selectedTopics.length} chủ đề):
                                            </Typography>
                                            <Chip
                                                size="small"
                                                label={`Tổng theo chuyên đề: ${totalTopicQuestions} / ${totalSelected} câu`}
                                                color={totalTopicQuestions === totalSelected ? 'success' : 'error'}
                                                sx={{ fontWeight: 'bold' }}
                                            />
                                        </Box>
                                        <Stack spacing={1}>
                                            {selectedTopics.map((t, idx) => (
                                                <Box
                                                    key={`${t.title}-${idx}`}
                                                    sx={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: 1.5,
                                                        bgcolor: 'white',
                                                        p: 1,
                                                        px: 1.5,
                                                        borderRadius: 1.5,
                                                        border: '1px solid #e0e0e0',
                                                    }}
                                                >
                                                    <Typography variant="body2" sx={{ flex: 1, fontWeight: 500 }}>
                                                        {idx + 1}. {t.title}
                                                    </Typography>
                                                    <TextField
                                                        type="number"
                                                        size="small"
                                                        label="Số câu"
                                                        value={t.count}
                                                        onChange={(e) => handleTopicCountChange(idx, e.target.value)}
                                                        inputProps={{ min: 1, max: MAX_QUESTIONS_PER_RUN, style: { textAlign: 'center' } }}
                                                        sx={{ width: 90 }}
                                                    />
                                                    <IconButton size="small" color="error" onClick={() => handleRemoveTopic(idx)}>
                                                        <DeleteIcon fontSize="small" />
                                                    </IconButton>
                                                </Box>
                                            ))}
                                        </Stack>
                                    </Paper>
                                )}

                                <Box display="flex" alignItems="center" flexWrap="wrap" gap={1}>
                                    <Typography variant="body2" fontWeight="bold" color="textSecondary">
                                        Mẫu nhanh:
                                    </Typography>
                                    <Chip label="Kiểm tra 15 phút (6 câu)" onClick={() => applyPreset('15p')} clickable size="small" color="primary" variant="outlined" />
                                    <Chip label="Kiểm tra 45 phút (12 câu)" onClick={() => applyPreset('45p')} clickable size="small" color="secondary" variant="outlined" />
                                    <Chip label="Đề chuẩn GDPT 2018 (22 câu)" onClick={() => applyPreset('gdpt2018')} clickable size="small" color="success" variant="outlined" />
                                    <Chip label="Chỉ Đúng/Sai & Trả lời ngắn (8 câu)" onClick={() => applyPreset('tf_short')} clickable size="small" color="warning" variant="outlined" />
                                </Box>

                                <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
                                    <Table size="small">
                                        <TableHead>
                                            <TableRow sx={{ bgcolor: '#ede7f6' }}>
                                                <TableCell sx={{ fontWeight: 'bold' }}>Dạng thức câu hỏi (GDPT 2018)</TableCell>
                                                <TableCell align="center" sx={{ fontWeight: 'bold', width: 100 }}>Nhận biết</TableCell>
                                                <TableCell align="center" sx={{ fontWeight: 'bold', width: 100 }}>Thông hiểu</TableCell>
                                                <TableCell align="center" sx={{ fontWeight: 'bold', width: 100 }}>Vận dụng</TableCell>
                                                <TableCell align="center" sx={{ fontWeight: 'bold', width: 80 }}>Tổng</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {['MCQ', 'TF', 'SHORT'].map((type) => {
                                                const row = matrix[type];
                                                const rowSum = (row.NB || 0) + (row.TH || 0) + (row.VD || 0);
                                                return (
                                                    <TableRow key={type}>
                                                        <TableCell>
                                                            <Typography variant="body2" fontWeight="bold">
                                                                {TYPE_META[type].label}
                                                            </Typography>
                                                        </TableCell>
                                                        {['NB', 'TH', 'VD'].map((lvl) => (
                                                            <TableCell align="center" key={lvl}>
                                                                <TextField
                                                                    type="number"
                                                                    size="small"
                                                                    value={row[lvl]}
                                                                    onChange={(e) => handleMatrixChange(type, lvl, e.target.value)}
                                                                    inputProps={{ min: 0, max: MAX_QUESTIONS_PER_RUN, style: { textAlign: 'center', padding: '6px' } }}
                                                                    sx={{ width: 68 }}
                                                                />
                                                            </TableCell>
                                                        ))}
                                                        <TableCell align="center">
                                                            <Chip label={rowSum} size="small" color={rowSum > 0 ? TYPE_META[type].color : 'default'} />
                                                        </TableCell>
                                                    </TableRow>
                                                );
                                            })}
                                        </TableBody>
                                    </Table>
                                </TableContainer>

                                <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
                                    <FormControlLabel
                                        control={
                                            <Switch
                                                checked={realWorldContext}
                                                onChange={(e) => setRealWorldContext(e.target.checked)}
                                                color="secondary"
                                            />
                                        }
                                        label="Ưu tiên lồng ghép bài toán thực tế (ở mức Thông hiểu / Vận dụng)"
                                    />
                                    <Chip
                                        label={`Tổng lượt này: ${totalSelected} / ${MAX_QUESTIONS_PER_RUN} câu`}
                                        color={totalSelected >= 1 && totalSelected <= MAX_QUESTIONS_PER_RUN ? 'success' : 'error'}
                                        sx={{ fontWeight: 'bold' }}
                                    />
                                </Box>
                            </>
                        ) : (
                            /* Chế độ Nhập đề từ File giáo viên (PDF, Word .docx, Ảnh chụp điện thoại) */
                            <Paper
                                variant="outlined"
                                sx={{
                                    p: 3,
                                    textAlign: 'center',
                                    borderStyle: 'dashed',
                                    borderWidth: 2,
                                    borderColor: '#673ab7',
                                    borderRadius: 2,
                                    bgcolor: '#faf8ff',
                                }}
                            >
                                <CloudUploadIcon sx={{ fontSize: 48, color: '#673ab7', mb: 1 }} />
                                <Typography variant="subtitle1" fontWeight="bold" color="primary" gutterBottom>
                                    Tải lên đề thi của giáo viên (PDF, Word .docx hoặc Ảnh chụp điện thoại)
                                </Typography>
                                <Typography variant="body2" color="textSecondary" sx={{ mb: 2, maxWidth: 620, mx: 'auto' }}>
                                    AI sẽ tự động chuyển toàn bộ đề sang LaTeX đẹp, đóng vai giáo viên giỏi bổ sung lời giải chính xác nếu thiếu, vẽ hình Toán học bằng <b>TikZ</b> (hình không gian, hình phẳng, vectơ, tọa độ, đồ thị, BBT) và gợi ý vẽ ảnh minh họa cho bài toán thực tế.
                                </Typography>

                                <Stack direction="row" spacing={1.5} justifyContent="center" alignItems="center" flexWrap="wrap">
                                    <Button
                                        variant="contained"
                                        component="label"
                                        color="secondary"
                                        startIcon={<CloudUploadIcon />}
                                        sx={{ fontWeight: 'bold', px: 3, borderRadius: 2 }}
                                    >
                                        Chọn tệp hoặc Chụp ảnh
                                        <input
                                            type="file"
                                            hidden
                                            accept=".pdf,.docx,image/*"
                                            onChange={(e) => {
                                                const f = e.target.files?.[0] || null;
                                                setUploadedFile(f);
                                                setErrorMsg('');
                                            }}
                                        />
                                    </Button>

                                    {uploadedFile && (
                                        <Button
                                            size="small"
                                            color="error"
                                            variant="outlined"
                                            onClick={() => setUploadedFile(null)}
                                        >
                                            Bỏ chọn
                                        </Button>
                                    )}
                                </Stack>

                                {uploadedFile && (
                                    <Chip
                                        label={`Đã chọn: ${uploadedFile.name} (${(uploadedFile.size / 1024).toFixed(1)} KB)`}
                                        color="success"
                                        sx={{ mt: 2, fontWeight: 'bold' }}
                                    />
                                )}
                            </Paper>
                        )}

                        <TextField
                            fullWidth
                            multiline
                            rows={2}
                            size="small"
                            label="Yêu cầu bổ sung cho AI (không bắt buộc)"
                            placeholder={
                                sourceMode === 'file'
                                    ? 'VD: Chỉ trích xuất từ câu 1 đến câu 10, vẽ hình không gian có nét đứt rõ ràng...'
                                    : 'VD: Có ít nhất 1 câu đọc bảng biến thiên và 1 câu đọc đồ thị hàm số...'
                            }
                            value={customNote}
                            onChange={(e) => setCustomNote(e.target.value)}
                            sx={{ bgcolor: 'white' }}
                        />

                        {generating && (
                            <Alert severity="info" icon={<CircularProgress size={20} />}>
                                {progressText || `AI đang xử lý...`}
                            </Alert>
                        )}
                    </Box>
                )}

                {/* ==================== BƯỚC 2: DUYỆT, THANG ĐIỂM & LƯU ==================== */}
                {activeStep === 1 && (
                    <Box display="flex" flexDirection="column" gap={2}>
                        <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: 'white' }}>
                            <Box
                                sx={{
                                    display: 'flex',
                                    flexDirection: { xs: 'column', sm: 'row' },
                                    gap: 1.5,
                                    width: '100%',
                                }}
                            >
                                <TextField
                                    fullWidth
                                    size="small"
                                    label="Tên đề thi"
                                    value={examTitle}
                                    onChange={(e) => setExamTitle(e.target.value)}
                                    sx={{ flex: 2 }}
                                />
                                <TextField
                                    size="small"
                                    type="number"
                                    label="Phút"
                                    value={duration}
                                    onChange={(e) => setDuration(e.target.value)}
                                    inputProps={{ min: 5, max: 180 }}
                                    sx={{ width: { xs: '100%', sm: 100 } }}
                                />
                                <TextField
                                    select
                                    fullWidth
                                    size="small"
                                    label="Lưu vào thư mục"
                                    value={targetFolderId}
                                    onChange={(e) => setTargetFolderId(e.target.value)}
                                    sx={{ flex: 1.2 }}
                                >
                                    <MenuItem value="">
                                        <em>Ngoài cùng (Không thư mục)</em>
                                    </MenuItem>
                                    {folders.map((f) => (
                                        <MenuItem key={f.id} value={f.id}>
                                            📁 {f.name}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </Box>

                            <Divider sx={{ my: 2 }} />

                            <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1} mb={1.5}>
                                <Typography variant="subtitle2" fontWeight="bold" color="primary">
                                    Cấu hình thang điểm cho đề thi này
                                </Typography>
                                <Chip
                                    label={`Tổng điểm dự kiến: ${scoreSummary.total} điểm`}
                                    color={scoreSummary.total === 10 ? 'success' : 'warning'}
                                    size="small"
                                    sx={{ fontWeight: 'bold' }}
                                />
                            </Box>

                            <Box
                                sx={{
                                    display: 'flex',
                                    flexDirection: { xs: 'column', sm: 'row' },
                                    gap: 1.5,
                                    width: '100%',
                                }}
                            >
                                <TextField
                                    fullWidth
                                    size="small"
                                    type="number"
                                    label={`Trắc nghiệm (${scoreSummary.mcqCount} câu)`}
                                    value={scoringConfig.mcq_point}
                                    onChange={(e) =>
                                        setScoringConfig((prev) => ({ ...prev, mcq_point: e.target.value }))
                                    }
                                    inputProps={{ min: 0, step: 0.05 }}
                                    helperText="Mặc định 0.5 đ/câu"
                                    sx={{ flex: 1 }}
                                />

                                <TextField
                                    select
                                    fullWidth
                                    size="small"
                                    label={`Cách chấm Đúng/Sai (${scoreSummary.tfCount} câu)`}
                                    value={scoringConfig.tf_mode}
                                    onChange={(e) =>
                                        setScoringConfig((prev) => ({ ...prev, tf_mode: e.target.value }))
                                    }
                                    helperText={
                                        scoringConfig.tf_mode === 'moet'
                                            ? '1 ý: 0.1 | 2 ý: 0.25 | 3 ý: 0.5 | 4 ý: 1.0'
                                            : 'Tính đều điểm cho mỗi ý đúng'
                                    }
                                    sx={{ flex: 1.8 }}
                                >
                                    <MenuItem value="moet">Chuẩn Bộ GD&ĐT (0.1 / 0.25 / 0.5 / 1.0)</MenuItem>
                                    <MenuItem value="linear">Tính đều theo từng ý đúng</MenuItem>
                                </TextField>

                                {scoringConfig.tf_mode === 'linear' && (
                                    <TextField
                                        select
                                        fullWidth
                                        size="small"
                                        label="Điểm / ý"
                                        value={scoringConfig.tf_item_point}
                                        onChange={(e) =>
                                            setScoringConfig((prev) => ({
                                                ...prev,
                                                tf_item_point: Number(e.target.value),
                                            }))
                                        }
                                        helperText="Mỗi ý đúng"
                                        sx={{ flex: 0.9 }}
                                    >
                                        <MenuItem value={0.25}>0.25 điểm</MenuItem>
                                        <MenuItem value={0.5}>0.5 điểm</MenuItem>
                                        <MenuItem value={1}>1.0 điểm</MenuItem>
                                    </TextField>
                                )}

                                <TextField
                                    fullWidth
                                    size="small"
                                    type="number"
                                    label={`Trả lời ngắn (${scoreSummary.shortCount} câu)`}
                                    value={scoringConfig.short_point}
                                    onChange={(e) =>
                                        setScoringConfig((prev) => ({ ...prev, short_point: e.target.value }))
                                    }
                                    inputProps={{ min: 0, step: 0.05 }}
                                    helperText="Mặc định 0.5 đ/câu"
                                    sx={{ flex: 1 }}
                                />
                            </Box>

                            <Stack direction="row" spacing={1} mt={2} flexWrap="wrap" useFlexGap>
                                <Button
                                    size="small"
                                    variant="outlined"
                                    color="secondary"
                                    startIcon={<AddCircleOutlineIcon />}
                                    onClick={() => {
                                        setAppendMode(true);
                                        setActiveStep(0);
                                    }}
                                >
                                    Sinh thêm câu
                                </Button>
                                <Button
                                    size="small"
                                    variant="outlined"
                                    color="primary"
                                    startIcon={<DownloadIcon />}
                                    onClick={handleExportTex}
                                    disabled={draftQuestions.length === 0}
                                >
                                    Tải mã LaTeX (.tex)
                                </Button>
                                <Box flex={1} />
                                <Chip
                                    label={`Tổng: ${draftQuestions.length} câu hỏi`}
                                    color="primary"
                                    variant="outlined"
                                    sx={{ fontWeight: 'bold' }}
                                />
                            </Stack>
                        </Paper>

                        <Alert severity="warning" sx={{ py: 0.5 }}>
                            Giáo viên nên kiểm tra nhanh đáp án và lời giải của AI trước khi bấm <b>Lưu vào Kho đề cá nhân</b>. Bấm biểu tượng cây bút ở từng câu để sửa trực tiếp.
                        </Alert>

                        {draftQuestions.map((q, qIdx) => {
                            const isEditing = editingIdx === qIdx;
                            const isSolOpen = !!openSolutions[qIdx];
                            const typeInfo = TYPE_META[q.question_type] || TYPE_META.MCQ;
                            const levelInfo = LEVEL_META[q.level] || LEVEL_META.TH;

                            return (
                                <Paper
                                    key={qIdx}
                                    elevation={isEditing ? 4 : 1}
                                    sx={{
                                        p: 2,
                                        borderRadius: 2,
                                        border: isEditing ? '2px solid #673ab7' : '1px solid #e0e0e0',
                                        bgcolor: 'white',
                                    }}
                                >
                                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={1.5}>
                                        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                                            <Typography variant="subtitle1" fontWeight="bold" color="primary">
                                                Câu {qIdx + 1}
                                            </Typography>
                                            <Chip label={typeInfo.short} size="small" color={typeInfo.color} />
                                            <Chip label={levelInfo.label} size="small" color={levelInfo.color} variant="outlined" />
                                            {q.tikz_code && (
                                                <Chip label="Có hình TikZ" size="small" color="secondary" variant="outlined" />
                                            )}
                                        </Stack>
                                        <Box>
                                            <Tooltip title={isEditing ? 'Xong chỉnh sửa' : 'Sửa câu hỏi & công thức'}>
                                                <IconButton
                                                    size="small"
                                                    color={isEditing ? 'success' : 'primary'}
                                                    onClick={() => setEditingIdx(isEditing ? null : qIdx)}
                                                >
                                                    {isEditing ? <CheckIcon /> : <EditIcon fontSize="small" />}
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title="Xóa câu này">
                                                <IconButton size="small" color="error" onClick={() => removeQuestion(qIdx)}>
                                                    <DeleteIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                        </Box>
                                    </Box>

                                    {!isEditing ? (
                                        <Box>
                                            <Typography variant="body1" component="div" sx={{ mb: 1.5 }}>
                                                <RichMathContent text={q.content} />
                                            </Typography>

                                            {q.svg_preview && (
                                                <Box
                                                    sx={{
                                                        my: 1.5,
                                                        p: 1,
                                                        textAlign: 'center',
                                                        bgcolor: '#fff',
                                                        border: '1px solid #ececec',
                                                        borderRadius: 1.5,
                                                        '& svg': { maxWidth: '100%', height: 'auto' },
                                                    }}
                                                    dangerouslySetInnerHTML={{ __html: q.svg_preview }}
                                                />
                                            )}

                                            {q.tikz_code && (
                                                <Alert severity="info" sx={{ my: 1, py: 0.5 }}>
                                                    Đã tạo mã hình vẽ <b>TikZ (LaTeX)</b> chuẩn — sẽ tự động đóng gói khi bấm <b>Tải mã LaTeX (.tex)</b>.
                                                </Alert>
                                            )}

                                            {q.real_image_prompt && (
                                                <Alert severity="warning" sx={{ my: 1, py: 0.5 }}>
                                                    <b>Gợi ý vẽ ảnh minh họa thực tế (AI Image):</b> {q.real_image_prompt}
                                                </Alert>
                                            )}

                                            {(q.question_type === 'MCQ' || q.question_type === 'TF') && (
                                                <Grid container spacing={1} mb={1}>
                                                    {(q.choices || []).map((c, cIdx) => (
                                                        <Grid item xs={12} sm={q.question_type === 'MCQ' ? 6 : 12} key={cIdx}>
                                                            <Box
                                                                sx={{
                                                                    p: 1,
                                                                    borderRadius: 1.5,
                                                                    border: '1px solid',
                                                                    borderColor: c.is_correct ? '#4caf50' : '#e0e0e0',
                                                                    bgcolor: c.is_correct ? '#e8f5e9' : '#fafafa',
                                                                    display: 'flex',
                                                                    alignItems: 'flex-start',
                                                                    gap: 1,
                                                                }}
                                                            >
                                                                <Typography
                                                                    variant="body2"
                                                                    fontWeight="bold"
                                                                    color={c.is_correct ? 'success.dark' : 'text.primary'}
                                                                    sx={{ minWidth: 24 }}
                                                                >
                                                                    {c.label || (q.question_type === 'MCQ' ? ['A', 'B', 'C', 'D'][cIdx] : ['a', 'b', 'c', 'd'][cIdx])}
                                                                    {q.question_type === 'MCQ' ? '.' : ')'}
                                                                </Typography>
                                                                <Box flex={1} fontSize="0.95rem">
                                                                    <RichMathContent text={c.content} />
                                                                </Box>
                                                                {q.question_type === 'TF' && (
                                                                    <Chip
                                                                        label={c.is_correct ? 'Đúng' : 'Sai'}
                                                                        size="small"
                                                                        color={c.is_correct ? 'success' : 'default'}
                                                                    />
                                                                )}
                                                            </Box>
                                                        </Grid>
                                                    ))}
                                                </Grid>
                                            )}

                                            {q.question_type === 'SHORT' && (
                                                <Box
                                                    sx={{
                                                        p: 1.2,
                                                        mb: 1,
                                                        borderRadius: 1.5,
                                                        bgcolor: '#fff8e1',
                                                        border: '1px solid #ffca28',
                                                        display: 'inline-block',
                                                    }}
                                                >
                                                    <Typography variant="body2" fontWeight="bold">
                                                        Đáp án số:{' '}
                                                        <span style={{ color: '#d84315', fontSize: '1rem' }}>
                                                            {q.short_answer_correct ?? 'Chưa có'}
                                                        </span>
                                                    </Typography>
                                                </Box>
                                            )}

                                            <Box mt={1}>
                                                <Button
                                                    size="small"
                                                    color="inherit"
                                                    endIcon={isSolOpen ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                                                    onClick={() =>
                                                        setOpenSolutions((prev) => ({ ...prev, [qIdx]: !prev[qIdx] }))
                                                    }
                                                    sx={{ textTransform: 'none', color: '#5e35b1' }}
                                                >
                                                    {isSolOpen ? 'Ẩn lời giải chi tiết' : 'Xem lời giải chi tiết của AI'}
                                                </Button>
                                                <Collapse in={isSolOpen}>
                                                    <Box
                                                        sx={{
                                                            mt: 1,
                                                            p: 1.5,
                                                            borderRadius: 1.5,
                                                            bgcolor: '#f3e5f5',
                                                            borderLeft: '4px solid #7b1fa2',
                                                            fontSize: '0.92rem',
                                                        }}
                                                    >
                                                        <RichMathContent text={q.solution || 'Không có lời giải.'} />
                                                    </Box>
                                                </Collapse>
                                            </Box>
                                        </Box>
                                    ) : (
                                        <Box display="flex" flexDirection="column" gap={1.5}>
                                            <TextField
                                                fullWidth
                                                multiline
                                                minRows={2}
                                                size="small"
                                                label="Nội dung câu hỏi (dùng $...$, [BBT]...[/BBT], [GRAPH]...[/GRAPH])"
                                                value={q.content}
                                                onChange={(e) => updateQuestion(qIdx, { content: e.target.value })}
                                            />
                                            <Box sx={{ p: 1.2, bgcolor: '#f5f5f5', borderRadius: 1.5, fontSize: '0.92rem' }}>
                                                <Typography variant="caption" color="textSecondary" display="block" mb={0.5}>
                                                    Xem trước công thức / bảng biến thiên / đồ thị:
                                                </Typography>
                                                <RichMathContent text={q.content} />
                                            </Box>

                                            {q.tikz_code !== undefined && q.tikz_code !== null && (
                                                <TextField
                                                    fullWidth
                                                    multiline
                                                    minRows={3}
                                                    size="small"
                                                    label="Mã hình vẽ TikZ (LaTeX)"
                                                    value={q.tikz_code || ''}
                                                    onChange={(e) => updateQuestion(qIdx, { tikz_code: e.target.value })}
                                                    InputProps={{ sx: { fontFamily: 'monospace', fontSize: '0.85rem' } }}
                                                />
                                            )}

                                            {(q.question_type === 'MCQ' || q.question_type === 'TF') && (
                                                <Box display="flex" flexDirection="column" gap={1}>
                                                    <Typography variant="caption" fontWeight="bold" color="textSecondary">
                                                        {q.question_type === 'MCQ'
                                                            ? 'Chọn 1 đáp án đúng:'
                                                            : 'Tích chọn các mệnh đề Đúng:'}
                                                    </Typography>
                                                    {(q.choices || []).map((c, cIdx) => (
                                                        <Box key={cIdx} display="flex" alignItems="center" gap={1}>
                                                            {q.question_type === 'MCQ' ? (
                                                                <Radio
                                                                    size="small"
                                                                    checked={!!c.is_correct}
                                                                    onChange={() => toggleChoiceCorrect(qIdx, cIdx)}
                                                                    color="success"
                                                                />
                                                            ) : (
                                                                <Checkbox
                                                                    size="small"
                                                                    checked={!!c.is_correct}
                                                                    onChange={() => toggleChoiceCorrect(qIdx, cIdx)}
                                                                    color="success"
                                                                />
                                                            )}
                                                            <TextField
                                                                fullWidth
                                                                size="small"
                                                                label={`Phương án ${c.label || cIdx + 1}`}
                                                                value={c.content}
                                                                onChange={(e) => updateChoiceContent(qIdx, cIdx, e.target.value)}
                                                            />
                                                        </Box>
                                                    ))}
                                                </Box>
                                            )}

                                            {q.question_type === 'SHORT' && (
                                                <TextField
                                                    size="small"
                                                    type="number"
                                                    label="Đáp án số đúng (dùng dấu chấm thập phân, VD: 2.5)"
                                                    value={q.short_answer_correct ?? ''}
                                                    onChange={(e) =>
                                                        updateQuestion(qIdx, {
                                                            short_answer_correct:
                                                                e.target.value === '' ? null : Number(e.target.value),
                                                        })
                                                    }
                                                    sx={{ maxWidth: 320 }}
                                                />
                                            )}

                                            <Divider />
                                            <TextField
                                                fullWidth
                                                multiline
                                                minRows={2}
                                                size="small"
                                                label="Lời giải chi tiết"
                                                value={q.solution || ''}
                                                onChange={(e) => updateQuestion(qIdx, { solution: e.target.value })}
                                            />
                                        </Box>
                                    )}
                                </Paper>
                            );
                        })}
                    </Box>
                )}
            </DialogContent>

            <DialogActions sx={{ p: 2, bgcolor: '#f5f5f5', justifyContent: 'space-between' }}>
                {activeStep === 0 ? (
                    <>
                        <Button onClick={handleResetAndClose} color="inherit" disabled={generating}>
                            Đóng
                        </Button>
                        <Button
                            variant="contained"
                            color="secondary"
                            startIcon={generating ? <CircularProgress size={18} color="inherit" /> : <AutoAwesomeIcon />}
                            onClick={sourceMode === 'file' ? handleParseFromFile : handleGenerate}
                            disabled={
                                generating ||
                                (sourceMode === 'file'
                                    ? !uploadedFile
                                    : totalSelected < 1 || totalSelected > MAX_QUESTIONS_PER_RUN)
                            }
                            sx={{ fontWeight: 'bold', px: 3, borderRadius: 3 }}
                        >
                            {generating
                                ? sourceMode === 'file'
                                    ? 'AI đang đọc & chuyển LaTeX...'
                                    : 'Đang tạo đề bằng AI...'
                                : sourceMode === 'file'
                                ? appendMode
                                    ? 'Nhập thêm câu từ tệp'
                                    : 'Phân tích tệp & Tạo bản nháp'
                                : appendMode
                                ? `Sinh thêm ${totalSelected} câu`
                                : `Tạo bản nháp (${totalSelected} câu)`}
                        </Button>
                    </>
                ) : (
                    <>
                        <Button
                            startIcon={<ArrowBackIcon />}
                            onClick={() => {
                                setAppendMode(false);
                                setActiveStep(0);
                            }}
                            disabled={saving}
                        >
                            Cấu hình lại từ đầu
                        </Button>
                        <Button
                            variant="contained"
                            color="primary"
                            startIcon={saving ? <CircularProgress size={18} color="inherit" /> : <SaveIcon />}
                            onClick={handleSaveExam}
                            disabled={saving || draftQuestions.length === 0}
                            sx={{ fontWeight: 'bold', px: 3, borderRadius: 3 }}
                        >
                            {saving ? 'Đang lưu...' : 'Lưu vào Kho Đề Cá Nhân'}
                        </Button>
                    </>
                )}
            </DialogActions>
        </Dialog>
    );
};

export default AIExamGeneratorDialog;