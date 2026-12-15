import { Paper } from '@mui/material'

export default function SectionCard({
  children,
  accent = false,
  sx,
  ...props
}) {
  return (
    <Paper
      variant="outlined"
      sx={[
        {
          p: { xs: 2.5, sm: 3 },
          borderRadius: '8px',
          bgcolor: 'background.paper',
          borderColor: 'divider',
          ...(accent && {
            borderTop: '2px solid',
            borderTopColor: 'primary.main',
          }),
        },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
      {...props}
    >
      {children}
    </Paper>
  )
}
