import { Box, Button, MenuItem, TextField, Typography } from '@mui/material';
import NavigateBeforeIcon from '@mui/icons-material/NavigateBefore';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';

interface TablePaginationBarProps {
  totalItems: number;
  page: number;
  rowsPerPage: number;
  itemLabel?: string;
  onPageChange: (nextPage: number) => void;
  onRowsPerPageChange: (nextRowsPerPage: number) => void;
}

/**
 * Shared table footer pagination bar with page size selector and Sebelumnya / Next navigation buttons.
 */
export default function TablePaginationBar({
  totalItems,
  page,
  rowsPerPage,
  itemLabel = 'data',
  onPageChange,
  onRowsPerPageChange,
}: TablePaginationBarProps) {
  if (totalItems === 0) return null;

  const totalPages = rowsPerPage === -1 ? 1 : Math.max(1, Math.ceil(totalItems / rowsPerPage));
  const safePage = Math.min(page, totalPages - 1);
  const startItem = rowsPerPage === -1 ? 1 : safePage * rowsPerPage + 1;
  const endItem = rowsPerPage === -1 ? totalItems : Math.min((safePage + 1) * rowsPerPage, totalItems);

  return (
    <Box
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 2,
        px: 2.5,
        py: 1.5,
        borderTop: '1px solid #eef2f6',
        backgroundColor: '#f8fafc',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
        <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.82rem' }}>
          Menampilkan <strong>{startItem}–{endItem}</strong> dari <strong>{totalItems}</strong> {itemLabel}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.82rem' }}>
            Tampilkan:
          </Typography>
          <TextField
            select
            size="small"
            value={rowsPerPage}
            onChange={(e) => {
              onRowsPerPageChange(Number(e.target.value));
              onPageChange(0);
            }}
            sx={{
              minWidth: 90,
              '& .MuiSelect-select': { py: 0.5, fontSize: '0.82rem' },
              backgroundColor: '#fff',
            }}
          >
            <MenuItem value={10}>10</MenuItem>
            <MenuItem value={25}>25</MenuItem>
            <MenuItem value={50}>50</MenuItem>
            <MenuItem value={-1}>Semua</MenuItem>
          </TextField>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Button
          variant="outlined"
          size="small"
          startIcon={<NavigateBeforeIcon />}
          disabled={safePage === 0 || rowsPerPage === -1}
          onClick={() => onPageChange(Math.max(0, safePage - 1))}
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          Sebelumnya
        </Button>
        <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.82rem', px: 1 }}>
          Halaman {safePage + 1} / {totalPages}
        </Typography>
        <Button
          variant="contained"
          size="small"
          endIcon={<NavigateNextIcon />}
          disabled={safePage >= totalPages - 1 || rowsPerPage === -1}
          onClick={() => onPageChange(Math.min(totalPages - 1, safePage + 1))}
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          Next
        </Button>
      </Box>
    </Box>
  );
}
