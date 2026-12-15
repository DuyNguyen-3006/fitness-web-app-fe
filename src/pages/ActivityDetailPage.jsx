import { Stack } from '@mui/material'
import ActivityDetail from '@/features/activities/components/ActivityDetail.jsx'
import PageHeader from '@/shared/ui/PageHeader.jsx'

export default function ActivityDetailPage() {
  return (
    <Stack spacing={3}>
      <PageHeader
        title="Session breakdown"
        backTo="/activities"
        backLabel="Back to training log"
      />
      <ActivityDetail />
    </Stack>
  )
}
