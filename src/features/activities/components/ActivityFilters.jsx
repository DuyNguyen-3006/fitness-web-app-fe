import {
  Alert,
  Box,
  Button,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
} from '@mui/material'

import { ACTIVITY_TYPES } from '@/features/activities/activityTypes.js'
import { SORT_OPTIONS } from '@/features/activities/activityFilterUtils.js'
import SectionCard from '@/shared/ui/SectionCard.jsx'

export default function ActivityFilters({
  filters,
  onChange,
  onReset,
  hasActiveFilters,
  dateRangeError,
  onExportCsv,
  exporting,
  exportError,
}) {
  return (
    <SectionCard sx={{ p: { xs: 2, sm: 2.5 } }}>
      <Stack spacing={2}>
        <Grid container spacing={1.5} alignItems="center">
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <TextField
              fullWidth
              size="small"
              label="Search keyword"
              placeholder="Type or metric note..."
              value={filters.keyword}
              onChange={(e) => onChange({ keyword: e.target.value })}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <FormControl fullWidth size="small">
              <InputLabel id="filter-type-label">Activity type</InputLabel>
              <Select
                labelId="filter-type-label"
                label="Activity type"
                value={filters.type}
                onChange={(e) => onChange({ type: e.target.value })}
              >
                <MenuItem value="">All types</MenuItem>
                {ACTIVITY_TYPES.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <FormControl fullWidth size="small">
              <InputLabel id="filter-sort-label">Sort by</InputLabel>
              <Select
                labelId="filter-sort-label"
                label="Sort by"
                value={filters.sort}
                onChange={(e) => onChange({ sort: e.target.value })}
              >
                {SORT_OPTIONS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <TextField
              fullWidth
              size="small"
              type="date"
              label="From date"
              value={filters.from}
              onChange={(e) => onChange({ from: e.target.value })}
              error={Boolean(dateRangeError)}
              slotProps={{ inputLabel: { shrink: true } }}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <TextField
              fullWidth
              size="small"
              type="date"
              label="To date"
              value={filters.to}
              onChange={(e) => onChange({ to: e.target.value })}
              error={Boolean(dateRangeError)}
              slotProps={{ inputLabel: { shrink: true } }}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: { xs: 'stretch', sm: 'flex-end' },
                gap: 1,
              }}
            >
              {hasActiveFilters && (
                <Button
                  size="small"
                  variant="outlined"
                  color="inherit"
                  onClick={onReset}
                  sx={{ color: 'text.secondary', flex: { xs: 1, sm: 'initial' } }}
                >
                  Reset
                </Button>
              )}
              <Button
                size="small"
                variant="outlined"
                onClick={onExportCsv}
                disabled={exporting || Boolean(dateRangeError)}
                sx={{
                  borderColor: 'rgba(224, 36, 56, 0.45)',
                  color: 'primary.light',
                  flex: { xs: 1, sm: 'initial' },
                  '&:hover': {
                    borderColor: 'primary.main',
                    bgcolor: 'rgba(224, 36, 56, 0.1)',
                  },
                }}
              >
                {exporting ? 'Exporting...' : 'Export CSV'}
              </Button>
            </Box>
          </Grid>
        </Grid>

        {dateRangeError && (
          <Alert severity="warning" role="alert">
            {dateRangeError}
          </Alert>
        )}

        {exportError && (
          <Alert severity="error" role="alert">
            {exportError}
          </Alert>
        )}
      </Stack>
    </SectionCard>
  )
}
