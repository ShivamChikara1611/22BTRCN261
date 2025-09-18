import React from 'react';
import {
  Card,
  CardContent,
  Grid,
  TextField,
  IconButton
} from '@mui/material';
import {
  Delete,
  Link as LinkIcon,
  Schedule
} from '@mui/icons-material';
import { UrlForm as UrlFormType, FormErrors } from '../types';

interface UrlFormProps {
  form: UrlFormType;
  errors: FormErrors;
  onFormChange: (id: number, field: string, value: string) => void;
  onRemoveForm: (id: number) => void;
  canRemove: boolean;
  loading: boolean;
}

/**
 * Individual URL form component
 */
const UrlForm: React.FC<UrlFormProps> = ({ 
  form, 
  errors, 
  onFormChange, 
  onRemoveForm, 
  canRemove, 
  loading 
}) => {
  return (
    <Card sx={{ mb: 2, p: 2 }}>
      <CardContent>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, sm: 5 }}>
            <TextField
              fullWidth
              label="Original URL"
              placeholder="https://example.com"
              value={form.originalUrl}
              onChange={(e) => onFormChange(form.id, 'originalUrl', e.target.value)}
              error={!!errors[form.id]?.originalUrl}
              helperText={errors[form.id]?.originalUrl}
              disabled={loading}
              InputProps={{
                startAdornment: <LinkIcon sx={{ mr: 1, color: 'action.active' }} />
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  '&:hover fieldset': {
                    borderColor: 'primary.main',
                  }
                }
              }}
            />
          </Grid>
          
          <Grid size={{ xs: 12, sm: 3 }}>
            <TextField
              fullWidth
              label="Validity (minutes)"
              type="number"
              value={form.validity}
              onChange={(e) => onFormChange(form.id, 'validity', e.target.value)}
              error={!!errors[form.id]?.validity}
              helperText={errors[form.id]?.validity || 'Default: 30 minutes'}
              disabled={loading}
              InputProps={{
                startAdornment: <Schedule sx={{ mr: 1, color: 'action.active' }} />,
                inputProps: { min: 1, max: 525600 }
              }}
            />
          </Grid>
          
          <Grid size={{ xs: 12, sm: 3 }}>
            <TextField
              fullWidth
              label="Custom Code (optional)"
              placeholder="mycode"
              value={form.customCode}
              onChange={(e) => onFormChange(form.id, 'customCode', e.target.value)}
              error={!!errors[form.id]?.customCode}
              helperText={errors[form.id]?.customCode || '3-10 alphanumeric chars'}
              disabled={loading}
              inputProps={{ maxLength: 10 }}
            />
          </Grid>
          
          <Grid size={{ xs: 12, sm: 1 }}>
            {canRemove && (
              <IconButton 
                color="error" 
                onClick={() => onRemoveForm(form.id)}
                disabled={loading}
                sx={{
                  '&:hover': {
                    backgroundColor: 'error.light',
                    color: 'white'
                  }
                }}
              >
                <Delete />
              </IconButton>
            )}
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};

export default UrlForm;