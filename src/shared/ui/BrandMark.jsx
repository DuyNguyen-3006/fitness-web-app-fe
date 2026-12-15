import { Box } from '@mui/material'

export default function BrandMark({ size = 22 }) {
  return (
    <Box
      component="svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      sx={{ display: 'block', flexShrink: 0 }}
    >
      <path d="M3 19L6 11H9.5L6.5 19H3Z" fill="#E02438" />
      <path d="M9.5 19L13.5 7H17L13 19H9.5Z" fill="#E02438" />
      <path d="M16 19L20.5 4H23.5L19 19H16Z" fill="#F25566" />
    </Box>
  )
}
