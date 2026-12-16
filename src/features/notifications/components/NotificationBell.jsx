import { useState } from 'react'
import {
  Alert,
  Badge,
  Box,
  Button,
  Chip,
  Divider,
  IconButton,
  Popover,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material'
import { useNavigate } from 'react-router'

import { useNotifications } from '@/features/notifications/hooks/useNotifications.js'
import {
  formatNotificationType,
  formatRelativeTime,
  getNotificationTargetPath,
} from '@/features/notifications/notificationUtils.js'

function BellIcon() {
  return (
    <Box
      component="svg"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      sx={{ width: 20, height: 20, display: 'block' }}
    >
      <path
        d="M15 17H20L18.595 15.595A1.98 1.98 0 0 1 18 14.186V11A6 6 0 0 0 6 11V14.186C6 14.716 5.789 15.225 5.405 15.595L4 17H9M15 17V18A3 3 0 0 1 9 18V17M15 17H9"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Box>
  )
}

export default function NotificationBell() {
  const navigate = useNavigate()
  const [anchorEl, setAnchorEl] = useState(null)
  const {
    notifications,
    unreadCount,
    loading,
    error,
    unreadOnly,
    setUnreadOnly,
    refresh,
    silentRefresh,
    markRead,
    markAllRead,
    markingAll,
  } = useNotifications()

  const open = Boolean(anchorEl)

  const handleOpen = (event) => {
    setAnchorEl(event.currentTarget)
    if (!loading) {
      silentRefresh()
    }
  }

  const handleClose = () => {
    setAnchorEl(null)
  }

  const handleSelectNotification = (notification) => {
    void markRead(notification)
    const targetPath = getNotificationTargetPath(notification)
    handleClose()
    if (targetPath) {
      navigate(targetPath)
    }
  }

  return (
    <>
      <IconButton
        aria-label={
          unreadCount > 0
            ? `Notifications (${unreadCount} unread)`
            : 'Notifications'
        }
        aria-haspopup="true"
        aria-expanded={open}
        onClick={handleOpen}
        size="small"
        sx={{
          color: open ? 'text.primary' : 'text.secondary',
          border: '1px solid',
          borderColor: open ? 'rgba(224, 36, 56, 0.45)' : 'divider',
          borderRadius: '6px',
          width: 36,
          height: 36,
          transition: 'border-color 150ms ease, color 150ms ease, background-color 150ms ease',
          '&:hover': {
            color: 'text.primary',
            borderColor: 'rgba(255, 255, 255, 0.24)',
            bgcolor: 'rgba(255, 255, 255, 0.04)',
          },
        }}
      >
        <Badge
          badgeContent={unreadCount}
          color="primary"
          max={99}
          sx={{
            '& .MuiBadge-badge': {
              fontSize: '0.68rem',
              fontWeight: 700,
              fontVariantNumeric: 'tabular-nums',
              minWidth: 17,
              height: 17,
              padding: '0 4px',
            },
          }}
        >
          <BellIcon />
        </Badge>
      </IconButton>

      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            sx: {
              mt: 1,
              width: { xs: 'calc(100vw - 32px)', sm: 372 },
              maxWidth: 380,
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider',
              borderTop: '2px solid',
              borderTopColor: 'primary.main',
              borderRadius: '8px',
              boxShadow: '0 16px 40px rgba(0, 0, 0, 0.48)',
              overflow: 'hidden',
            },
          },
        }}
      >
        <Box
          sx={{
            px: 2,
            py: 1.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography
              sx={{
                fontSize: '0.75rem',
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: 'text.primary',
              }}
            >
              Notifications
            </Typography>
            {unreadCount > 0 && (
              <Chip
                label={unreadCount}
                size="small"
                sx={{
                  height: 20,
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  fontVariantNumeric: 'tabular-nums',
                  bgcolor: 'rgba(224, 36, 56, 0.14)',
                  color: 'primary.light',
                  border: '1px solid rgba(224, 36, 56, 0.36)',
                }}
              />
            )}
          </Box>

          <Button
            size="small"
            onClick={markAllRead}
            disabled={unreadCount === 0 || markingAll}
            sx={{
              fontSize: '0.75rem',
              py: 0.25,
              px: 1,
              color: 'primary.light',
              minWidth: 'auto',
            }}
          >
            {markingAll ? 'Updating...' : 'Mark all read'}
          </Button>
        </Box>

        <Box sx={{ px: 2, pb: 1.25, display: 'flex', gap: 1 }}>
          <Button
            size="small"
            variant={!unreadOnly ? 'contained' : 'outlined'}
            color={!unreadOnly ? 'primary' : 'inherit'}
            onClick={() => setUnreadOnly(false)}
            sx={{ py: 0.25, px: 1.25, fontSize: '0.75rem' }}
          >
            All
          </Button>
          <Button
            size="small"
            variant={unreadOnly ? 'contained' : 'outlined'}
            color={unreadOnly ? 'primary' : 'inherit'}
            onClick={() => setUnreadOnly(true)}
            sx={{ py: 0.25, px: 1.25, fontSize: '0.75rem' }}
          >
            Unread
          </Button>
        </Box>

        <Divider />

        <Box sx={{ maxHeight: 360, overflowY: 'auto' }}>
          {loading && (
            <Stack spacing={1.5} sx={{ p: 2 }}>
              {[0, 1, 2].map((index) => (
                <Box key={index}>
                  <Skeleton variant="text" width="40%" height={18} />
                  <Skeleton variant="text" width="90%" height={20} />
                  <Skeleton variant="text" width="65%" height={16} />
                </Box>
              ))}
            </Stack>
          )}

          {!loading && error && (
            <Box sx={{ p: 2 }}>
              <Alert
                severity="error"
                action={
                  <Button color="inherit" size="small" onClick={refresh}>
                    Retry
                  </Button>
                }
              >
                Could not load notifications.
              </Alert>
            </Box>
          )}

          {!loading && !error && notifications.length === 0 && (
            <Box sx={{ px: 2.5, py: 4, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                {unreadOnly
                  ? 'No unread notifications.'
                  : "You're all caught up."}
              </Typography>
            </Box>
          )}

          {!loading &&
            !error &&
            notifications.map((notification, index) => {
              const meta = formatNotificationType(notification.type)
              const relTime = formatRelativeTime(notification.createdAt)
              return (
                <Box key={notification.id}>
                  {index > 0 && <Divider />}
                  <Box
                    role="button"
                    tabIndex={0}
                    onClick={() => handleSelectNotification(notification)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        handleSelectNotification(notification)
                      }
                    }}
                    sx={{
                      px: 2,
                      py: 1.5,
                      cursor: 'pointer',
                      bgcolor: notification.read
                        ? 'transparent'
                        : 'rgba(224, 36, 56, 0.05)',
                      transition: 'background-color 150ms ease',
                      '&:hover': {
                        bgcolor: 'rgba(255, 255, 255, 0.04)',
                      },
                      '&:focus-visible': {
                        outline: '2px solid',
                        outlineColor: 'primary.main',
                        outlineOffset: '-2px',
                      },
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 1,
                        mb: 0.5,
                      }}
                    >
                      <Box
                        sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}
                      >
                        {!notification.read && (
                          <Box
                            sx={{
                              width: 7,
                              height: 7,
                              borderRadius: '50%',
                              bgcolor: 'primary.main',
                              flexShrink: 0,
                            }}
                          />
                        )}
                        <Typography
                          variant="caption"
                          sx={{
                            fontWeight: 700,
                            letterSpacing: '0.06em',
                            textTransform: 'uppercase',
                            color: meta.color,
                          }}
                        >
                          {meta.label}
                        </Typography>
                      </Box>

                      {relTime && (
                        <Typography
                          variant="caption"
                          sx={{
                            color: 'text.muted',
                            fontWeight: 500,
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          {relTime}
                        </Typography>
                      )}
                    </Box>

                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: notification.read ? 500 : 700,
                        color: 'text.primary',
                        mb: 0.25,
                      }}
                    >
                      {notification.title}
                    </Typography>

                    <Typography
                      variant="caption"
                      sx={{
                        display: 'block',
                        color: 'text.secondary',
                        lineHeight: 1.5,
                      }}
                    >
                      {notification.message}
                    </Typography>
                  </Box>
                </Box>
              )
            })}
        </Box>
      </Popover>
    </>
  )
}
