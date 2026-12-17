import { useState, useEffect, useMemo, FormEvent } from 'react';
import {
  Box,
  Typography,
  Button,
  TextField,
  InputAdornment,
  IconButton,
  Chip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Snackbar,
  Tooltip,
  Stack,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import FolderSpecialIcon from '@mui/icons-material/FolderSpecial';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { googleSheetsService, DokumenData } from '../services/googleSheets';
import TetrisLoading from '../components/TetrisLoading';

interface FormState {
  judul: string;
  tahun: string;
  tag: string;
  url: string;
}

const EMPTY_FORM: FormState = {
  judul: '',
  tahun: new Date().getFullYear().toString(),
  tag: '',
  url: '',
};

const parseTags = (tagStr: string): string[] =>
  tagStr
    .split(',')
    .map(t => t.trim())
    .filter(Boolean);

const isValidHttpUrl = (value: string): boolean => {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

export default function DokumenPage() {
  const { isLoggedIn, login } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  // Inline login state when accessed directly while logged out
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginError, setLoginError] = useState('');

  // Data states
  const [docs, setDocs] = useState<DokumenData[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState('');
  const isConfigured = googleSheetsService.isDokumenConfigured();

  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedYear, setSelectedYear] = useState('ALL');
  const [selectedTag, setSelectedTag] = useState('ALL');

  // Form / Dialog states
  const [formOpen, setFormOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<DokumenData | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Delete confirmation state
  const [deleteTarget, setDeleteTarget] = useState<DokumenData | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Feedback snackbar
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  const loadData = async () => {
    if (!isConfigured) {
      setDocs([]);
      setFetchError('');
      setLoading(false);
      return;
    }
    setLoading(true);
    setFetchError('');
    try {
      const result = await googleSheetsService.fetchDokumenData();
      setDocs(result);
    } catch (err: any) {
      setFetchError(err?.message || 'Gagal memuat daftar dokumen dari Google Sheets.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      loadData();
    }
  }, [isLoggedIn]);

  const availableYears = useMemo(() => {
    const years = Array.from(new Set(docs.map(d => d.tahun).filter(Boolean)));
    return years.sort((a, b) => b.localeCompare(a));
  }, [docs]);

  const availableTags = useMemo(() => {
    const tagSet = new Set<string>();
    docs.forEach(d => {
      parseTags(d.tag).forEach(t => tagSet.add(t));
    });
    return Array.from(tagSet).sort((a, b) => a.localeCompare(b));
  }, [docs]);

  const filteredDocs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return docs.filter(doc => {
      const matchesYear = selectedYear === 'ALL' || doc.tahun === selectedYear;
      const docTags = parseTags(doc.tag);
      const matchesTag = selectedTag === 'ALL' || docTags.includes(selectedTag);
      const matchesSearch =
        !q ||
        doc.judul.toLowerCase().includes(q) ||
        doc.tahun.toLowerCase().includes(q) ||
        doc.tag.toLowerCase().includes(q);
      return matchesYear && matchesTag && matchesSearch;
    });
  }, [docs, searchQuery, selectedYear, selectedTag]);

  const hasActiveFilter = searchQuery.trim() !== '' || selectedYear !== 'ALL' || selectedTag !== 'ALL';

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedYear('ALL');
    setSelectedTag('ALL');
  };

  const handleInlineLogin = (e: FormEvent) => {
    e.preventDefault();
    const ok = login(loginUser.trim(), loginPass);
    if (ok) {
      setLoginError('');
      setLoginUser('');
      setLoginPass('');
    } else {
      setLoginError('Username atau password salah.');
    }
  };

  const handleCopyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setSnackbar({ open: true, message: 'Tautan dokumen berhasil disalin.', severity: 'success' });
    } catch {
      setSnackbar({ open: true, message: 'Gagal menyalin tautan.', severity: 'error' });
    }
  };

  const handleOpenAdd = () => {
    setEditingDoc(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setFormOpen(true);
  };

  const handleOpenEdit = (doc: DokumenData) => {
    setEditingDoc(doc);
    setForm({
      judul: doc.judul,
      tahun: doc.tahun,
      tag: doc.tag,
      url: doc.url,
    });
    setFormError('');
    setFormOpen(true);
  };

  const handleSubmitForm = async () => {
    const judul = form.judul.trim();
    const tahun = form.tahun.trim();
    const tag = form.tag.trim();
    const url = form.url.trim();

    if (!judul) {
      setFormError('Judul dokumen wajib diisi.');
      return;
    }
    if (!tahun) {
      setFormError('Tahun dokumen wajib diisi.');
      return;
    }
    if (!url || !isValidHttpUrl(url)) {
      setFormError('URL dokumen harus valid dan diawali http:// atau https://.');
      return;
    }

    setSubmitting(true);
    setFormError('');
    try {
      if (editingDoc) {
        await googleSheetsService.updateDokumenRow({
          rowIndex: editingDoc.rowIndex,
          judul,
          tahun,
          tag,
          url,
        });
        setSnackbar({ open: true, message: 'Dokumen berhasil diperbarui.', severity: 'success' });
      } else {
        await googleSheetsService.addDokumenRow({ judul, tahun, tag, url });
        setSnackbar({ open: true, message: 'Dokumen baru berhasil ditambahkan.', severity: 'success' });
      }
      setFormOpen(false);
      setTimeout(() => {
        loadData();
      }, 900);
    } catch (err: any) {
      setFormError(err?.message || 'Terjadi kesalahan saat menyimpan dokumen.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await googleSheetsService.deleteDokumenRow(deleteTarget.rowIndex);
      setDeleteTarget(null);
      setSnackbar({ open: true, message: 'Dokumen berhasil dihapus.', severity: 'success' });
      setTimeout(() => {
        loadData();
      }, 900);
    } catch (err: any) {
      setSnackbar({
        open: true,
        message: err?.message || 'Gagal menghapus dokumen.',
        severity: 'error',
      });
    } finally {
      setDeleting(false);
    }
  };

  // ─── UNAUTHENTICATED VIEW ("Akses Terbatas") ───
  if (!isLoggedIn) {
    return (
      <Box
        sx={{
          minHeight: '65vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          px: 2,
        }}
      >
        <Paper
          elevation={0}
          sx={{
            maxWidth: 440,
            width: '100%',
            p: { xs: 3, sm: 4 },
            borderRadius: 2,
            border: '1px solid #e2e8f0',
            textAlign: 'center',
          }}
        >
          <Box
            sx={{
              width: 52,
              height: 52,
              borderRadius: 1.5,
              bgcolor: 'rgba(0, 184, 172, 0.1)',
              color: 'primary.dark',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 2,
            }}
          >
            <LockOutlinedIcon fontSize="medium" />
          </Box>
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
            Akses Terbatas
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Menu Dokumen hanya dapat diakses oleh pengguna yang sudah masuk. Silakan masuk terlebih dahulu untuk melihat dan mengelola daftar dokumen penting.
          </Typography>

          {loginError && (
            <Alert severity="error" sx={{ mb: 2, textAlign: 'left', borderRadius: 1 }}>
              {loginError}
            </Alert>
          )}

          <Box component="form" onSubmit={handleInlineLogin} sx={{ textAlign: 'left' }}>
            <TextField
              fullWidth
              size="small"
              label="Username"
              value={loginUser}
              onChange={e => setLoginUser(e.target.value)}
              sx={{ mb: 1.5 }}
            />
            <TextField
              fullWidth
              size="small"
              type="password"
              label="Password"
              value={loginPass}
              onChange={e => setLoginPass(e.target.value)}
              sx={{ mb: 2.5 }}
            />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
              <Button
                type="submit"
                variant="contained"
                fullWidth
                sx={{ borderRadius: 1, py: 1 }}
              >
                Masuk
              </Button>
              <Button
                variant="outlined"
                fullWidth
                onClick={() => navigate('/')}
                sx={{ borderRadius: 1, py: 1 }}
              >
                Ke Dashboard
              </Button>
            </Stack>
          </Box>
        </Paper>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto' }}>
      {/* ─── HEADER ─── */}
      <Box
        sx={{
          mb: 3,
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          gap: 2,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: 1.5,
              bgcolor: 'primary.main',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <FolderSpecialIcon />
          </Box>
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary' }}>
              Dokumen Penting
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Arsip tautan dokumen resmi yang terhubung dengan Google Sheets (tab dokumens)
            </Typography>
          </Box>
        </Box>

        <Stack direction="row" spacing={1} sx={{ width: { xs: '100%', sm: 'auto' } }}>
          <Tooltip title="Muat ulang data">
            <span>
              <IconButton
                onClick={loadData}
                disabled={loading || !isConfigured}
                aria-label="Muat ulang data dokumen"
                sx={{
                  border: '1px solid #e2e8f0',
                  borderRadius: 1,
                  bgcolor: '#fff',
                }}
              >
                <RefreshIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleOpenAdd}
            disabled={!isConfigured}
            sx={{ borderRadius: 1, px: 2.5, py: 1, flex: { xs: 1, sm: 'none' } }}
          >
            Tambah Dokumen
          </Button>
        </Stack>
      </Box>

      {/* ─── UNCONFIGURED NOTICE ─── */}
      {!isConfigured && (
        <Alert severity="info" sx={{ mb: 3, borderRadius: 1.5 }}>
          URL Google Apps Script untuk modul Dokumen belum dikonfigurasi. Ikuti panduan di{' '}
          <strong>docs/google_sheets_dokumen_setup.md</strong> lalu isi{' '}
          <code>VITE_DOKUMEN_SHEET_URL</code> di file <code>.env</code> atau{' '}
          <code>DOKUMEN_SHEET_URL</code> di <code>src/services/googleSheets.ts</code>.
        </Alert>
      )}

      {/* ─── ERROR BANNER ─── */}
      {fetchError && (
        <Alert
          severity="error"
          sx={{ mb: 3, borderRadius: 1.5 }}
          action={
            <Button color="inherit" size="small" onClick={loadData}>
              Coba Lagi
            </Button>
          }
        >
          {fetchError}
        </Alert>
      )}

      {/* ─── SEARCH & FILTER BAR ─── */}
      <Paper
        elevation={0}
        sx={{
          p: 2,
          mb: 3,
          borderRadius: 1.5,
          border: '1px solid #e2e8f0',
          bgcolor: '#fff',
        }}
      >
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} alignItems={{ md: 'center' }}>
          <TextField
            fullWidth
            size="small"
            placeholder="Cari judul dokumen, tag, atau tahun..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" color="action" />
                </InputAdornment>
              ),
              endAdornment: searchQuery ? (
                <InputAdornment position="end">
                  <IconButton size="small" aria-label="Hapus pencarian" onClick={() => setSearchQuery('')}>
                    <ClearIcon fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ) : null,
            }}
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 1 } }}
          />

          <FormControl size="small" sx={{ minWidth: { xs: '100%', md: 160 } }}>
            <InputLabel id="filter-tahun-label">Tahun</InputLabel>
            <Select
              labelId="filter-tahun-label"
              label="Tahun"
              value={selectedYear}
              onChange={e => setSelectedYear(e.target.value)}
              sx={{ borderRadius: 1 }}
            >
              <MenuItem value="ALL">Semua Tahun</MenuItem>
              {availableYears.map(yr => (
                <MenuItem key={yr} value={yr}>
                  {yr}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {hasActiveFilter && (
            <Button
              size="small"
              onClick={handleResetFilters}
              sx={{ whiteSpace: 'nowrap', borderRadius: 1 }}
            >
              Reset Filter
            </Button>
          )}
        </Stack>

        {availableTags.length > 0 && (
          <Box sx={{ mt: 1.5, display: 'flex', flexWrap: 'wrap', gap: 0.75, alignItems: 'center' }}>
            <Typography variant="caption" color="text.secondary" sx={{ mr: 0.5, fontWeight: 600 }}>
              Tag:
            </Typography>
            <Chip
              label="Semua"
              size="small"
              clickable
              color={selectedTag === 'ALL' ? 'primary' : 'default'}
              variant={selectedTag === 'ALL' ? 'filled' : 'outlined'}
              onClick={() => setSelectedTag('ALL')}
              sx={{ borderRadius: 1 }}
            />
            {availableTags.map(tag => (
              <Chip
                key={tag}
                label={tag}
                size="small"
                clickable
                color={selectedTag === tag ? 'primary' : 'default'}
                variant={selectedTag === tag ? 'filled' : 'outlined'}
                onClick={() => setSelectedTag(prev => (prev === tag ? 'ALL' : tag))}
                sx={{ borderRadius: 1 }}
              />
            ))}
          </Box>
        )}

        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1.5 }}>
          Menampilkan {filteredDocs.length} dari {docs.length} dokumen
        </Typography>
      </Paper>

      {/* ─── CONTENT AREA ─── */}
      {loading ? (
        <TetrisLoading
          title="Memuat Dokumen..."
          subtitle="Mengambil daftar dokumen dari tab dokumens di Google Sheets"
        />
      ) : filteredDocs.length === 0 ? (
        <Paper
          elevation={0}
          sx={{
            p: { xs: 4, sm: 6 },
            textAlign: 'center',
            borderRadius: 2,
            border: '1px dashed #cbd5e1',
            bgcolor: '#fff',
          }}
        >
          <DescriptionOutlinedIcon sx={{ fontSize: 42, color: 'text.disabled', mb: 1.5 }} />
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
            {hasActiveFilter ? 'Dokumen tidak ditemukan' : 'Belum ada dokumen tersimpan'}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
            {hasActiveFilter
              ? 'Coba ubah kata kunci pencarian atau reset filter tahun dan tag.'
              : isConfigured
                ? 'Tambahkan dokumen pertama agar mudah dicari oleh tim.'
                : 'Konfigurasikan URL Google Apps Script terlebih dahulu untuk mulai memuat dan menambah dokumen.'}
          </Typography>
          {hasActiveFilter ? (
            <Button variant="outlined" onClick={handleResetFilters} sx={{ borderRadius: 1 }}>
              Reset Filter
            </Button>
          ) : (
            isConfigured && (
              <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpenAdd} sx={{ borderRadius: 1 }}>
                Tambah Dokumen
              </Button>
            )
          )}
        </Paper>
      ) : isMobile ? (
        /* ─── MOBILE CARD LIST (390px friendly) ─── */
        <Stack spacing={1.5}>
          {filteredDocs.map(doc => {
            const tags = parseTags(doc.tag);
            return (
              <Paper
                key={doc.rowIndex}
                elevation={0}
                sx={{
                  p: 2,
                  borderRadius: 1.5,
                  border: '1px solid #e2e8f0',
                  bgcolor: '#fff',
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1, mb: 1 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.35, wordBreak: 'break-word' }}>
                    {doc.judul}
                  </Typography>
                  {doc.tahun && (
                    <Chip
                      label={doc.tahun}
                      size="small"
                      sx={{
                        borderRadius: 1,
                        bgcolor: 'rgba(0, 184, 172, 0.1)',
                        color: 'primary.dark',
                        fontWeight: 700,
                        flexShrink: 0,
                      }}
                    />
                  )}
                </Box>

                {tags.length > 0 && (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mb: 1.5 }}>
                    {tags.map(t => (
                      <Chip key={t} label={t} size="small" variant="outlined" sx={{ borderRadius: 1 }} />
                    ))}
                  </Box>
                )}

                <Stack direction="row" spacing={1} justifyContent="space-between" alignItems="center">
                  <Button
                    size="small"
                    variant="contained"
                    endIcon={<OpenInNewIcon sx={{ fontSize: 16 }} />}
                    onClick={() => window.open(doc.url, '_blank', 'noopener,noreferrer')}
                    sx={{ borderRadius: 1, py: 0.6, px: 1.5 }}
                  >
                    Buka
                  </Button>
                  <Stack direction="row" spacing={0.5}>
                    <IconButton size="small" aria-label="Salin tautan" onClick={() => handleCopyUrl(doc.url)}>
                      <ContentCopyIcon fontSize="small" />
                    </IconButton>
                    <IconButton size="small" aria-label="Edit dokumen" onClick={() => handleOpenEdit(doc)}>
                      <EditOutlinedIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      color="error"
                      aria-label="Hapus dokumen"
                      onClick={() => setDeleteTarget(doc)}
                    >
                      <DeleteOutlineIcon fontSize="small" />
                    </IconButton>
                  </Stack>
                </Stack>
              </Paper>
            );
          })}
        </Stack>
      ) : (
        /* ─── DESKTOP TABLE ─── */
        <TableContainer
          component={Paper}
          elevation={0}
          sx={{
            borderRadius: 1.5,
            border: '1px solid #e2e8f0',
            bgcolor: '#fff',
          }}
        >
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: '#f8fafc' }}>
                <TableCell sx={{ fontWeight: 700, width: '44%' }}>Judul Dokumen</TableCell>
                <TableCell sx={{ fontWeight: 700, width: '12%' }}>Tahun</TableCell>
                <TableCell sx={{ fontWeight: 700, width: '26%' }}>Tag</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700, width: '18%' }}>
                  Aksi
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredDocs.map(doc => {
                const tags = parseTags(doc.tag);
                return (
                  <TableRow key={doc.rowIndex} hover>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                        {doc.judul}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      {doc.tahun ? (
                        <Chip
                          label={doc.tahun}
                          size="small"
                          sx={{
                            borderRadius: 1,
                            bgcolor: 'rgba(0, 184, 172, 0.1)',
                            color: 'primary.dark',
                            fontWeight: 700,
                          }}
                        />
                      ) : (
                        '-'
                      )}
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {tags.length > 0 ? (
                          tags.map(t => (
                            <Chip
                              key={t}
                              label={t}
                              size="small"
                              variant="outlined"
                              onClick={() => setSelectedTag(prev => (prev === t ? 'ALL' : t))}
                              sx={{ borderRadius: 1, cursor: 'pointer' }}
                            />
                          ))
                        ) : (
                          <Typography variant="caption" color="text.disabled">
                            -
                          </Typography>
                        )}
                      </Box>
                    </TableCell>
                    <TableCell align="right">
                      <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                        <Tooltip title="Buka dokumen">
                          <IconButton
                            size="small"
                            color="primary"
                            aria-label={`Buka ${doc.judul}`}
                            onClick={() => window.open(doc.url, '_blank', 'noopener,noreferrer')}
                          >
                            <OpenInNewIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Salin tautan">
                          <IconButton
                            size="small"
                            aria-label={`Salin tautan ${doc.judul}`}
                            onClick={() => handleCopyUrl(doc.url)}
                          >
                            <ContentCopyIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Edit dokumen">
                          <IconButton
                            size="small"
                            aria-label={`Edit ${doc.judul}`}
                            onClick={() => handleOpenEdit(doc)}
                          >
                            <EditOutlinedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Hapus dokumen">
                          <IconButton
                            size="small"
                            color="error"
                            aria-label={`Hapus ${doc.judul}`}
                            onClick={() => setDeleteTarget(doc)}
                          >
                            <DeleteOutlineIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* ─── ADD / EDIT DIALOG ─── */}
      <Dialog
        open={formOpen}
        onClose={() => !submitting && setFormOpen(false)}
        fullWidth
        maxWidth="sm"
        PaperProps={{ sx: { borderRadius: 2 } }}
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          {editingDoc ? 'Edit Dokumen' : 'Tambah Dokumen Baru'}
        </DialogTitle>
        <DialogContent dividers>
          {formError && (
            <Alert severity="error" sx={{ mb: 2, borderRadius: 1 }}>
              {formError}
            </Alert>
          )}
          <Stack spacing={2} sx={{ pt: 0.5 }}>
            <TextField
              label="Judul Dokumen"
              fullWidth
              required
              value={form.judul}
              onChange={e => setForm(prev => ({ ...prev, judul: e.target.value }))}
              placeholder="Contoh: Pedoman Tata Kelola Informasi Publik"
            />
            <TextField
              label="Tahun"
              fullWidth
              required
              value={form.tahun}
              onChange={e => setForm(prev => ({ ...prev, tahun: e.target.value }))}
              placeholder="Contoh: 2026"
            />
            <TextField
              label="Tag"
              fullWidth
              value={form.tag}
              onChange={e => setForm(prev => ({ ...prev, tag: e.target.value }))}
              placeholder="Contoh: SOP, KIP, Regulasi"
              helperText="Pisahkan beberapa tag dengan tanda koma (,)"
            />
            <TextField
              label="URL Dokumen"
              fullWidth
              required
              value={form.url}
              onChange={e => setForm(prev => ({ ...prev, url: e.target.value }))}
              placeholder="https://drive.google.com/..."
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setFormOpen(false)} disabled={submitting} sx={{ borderRadius: 1 }}>
            Batal
          </Button>
          <Button
            variant="contained"
            onClick={handleSubmitForm}
            disabled={submitting}
            sx={{ borderRadius: 1 }}
          >
            {submitting ? 'Menyimpan...' : editingDoc ? 'Simpan Perubahan' : 'Simpan Dokumen'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ─── DELETE CONFIRMATION DIALOG ─── */}
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: 2 } }}
      >
        <DialogTitle sx={{ fontWeight: 700 }}>Hapus Dokumen</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            Apakah Anda yakin ingin menghapus dokumen{' '}
            <strong>{deleteTarget?.judul}</strong> dari Google Sheet? Tindakan ini tidak dapat dibatalkan.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setDeleteTarget(null)} disabled={deleting} sx={{ borderRadius: 1 }}>
            Batal
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleConfirmDelete}
            disabled={deleting}
            sx={{ borderRadius: 1 }}
          >
            {deleting ? 'Menghapus...' : 'Hapus'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ─── SNACKBAR FEEDBACK ─── */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3500}
        onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
          severity={snackbar.severity}
          sx={{ borderRadius: 1 }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
