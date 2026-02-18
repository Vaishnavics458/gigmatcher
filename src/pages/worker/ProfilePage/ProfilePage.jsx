import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Paper,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  Avatar,
  Chip,
  Divider,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  CircularProgress,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
} from '@mui/material';
import {
  Edit as EditIcon,
  Star as StarIcon,
  Work as WorkIcon,
  LocationOn as LocationIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  Settings as SettingsIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import { useAuth } from '../../../hooks/useAuth';
import { supabase } from '../../../services/api/supabase';
//import Header from '../../../components/layout/Header/Header';
import WorkerLayout from '../../../components/layout/WorkerLayout/WorkerLayout';
function ProfilePage() {
  const { user, userProfile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [workerProfile, setWorkerProfile] = useState(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [skillsDialogOpen, setSkillsDialogOpen] = useState(false);
  const [settingsDialogOpen, setSettingsDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  // Form states
  const [editForm, setEditForm] = useState({
    name: '',
    phone: '',
    email: '',
    pincode: '',
  });

  const [newSkill, setNewSkill] = useState('');
  const [skillCategories, setSkillCategories] = useState([]);

  const [settingsForm, setSettingsForm] = useState({
    dailyCapacity: 3,
    availability: true,
  });

  useEffect(() => {
    loadProfile();
    loadSkillCategories();
  }, [user]);

  const loadProfile = async () => {
    try {
      const { data: worker, error } = await supabase
        .from('workers')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error) throw error;

      setWorkerProfile(worker);
      setEditForm({
        name: userProfile?.name || '',
        phone: userProfile?.phone || '',
        email: userProfile?.email || '',
        pincode: worker?.pincode || '',
      });
      setSettingsForm({
        dailyCapacity: worker?.daily_capacity || 3,
        availability: worker?.availability || true,
      });
    } catch (err) {
      console.error('Error loading profile:', err);
      setError('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const loadSkillCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('skill_categories')
        .select('*')
        .order('name');

      if (error) throw error;
      setSkillCategories(data || []);
    } catch (err) {
      console.error('Error loading skills:', err);
    }
  };

  const handleEditProfile = async () => {
    setSaving(true);
    setError('');

    try {
      // Update users table
      const { error: userError } = await supabase
        .from('users')
        .update({
          name: editForm.name,
          phone: editForm.phone,
          email: editForm.email,
        })
        .eq('id', user.id);

      if (userError) throw userError;

      // Update workers table
      const { error: workerError } = await supabase
        .from('workers')
        .update({
          pincode: editForm.pincode,
        })
        .eq('user_id', user.id);

      if (workerError) throw workerError;

      setSuccess('Profile updated successfully!');
      setEditDialogOpen(false);
      loadProfile();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Error updating profile:', err);
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleAddSkill = async (skillName) => {
    if (!skillName.trim()) return;

    try {
      const currentSkills = workerProfile?.skills || [];
      if (currentSkills.includes(skillName)) {
        setError('Skill already added');
        return;
      }

      const { error } = await supabase
        .from('workers')
        .update({
          skills: [...currentSkills, skillName],
        })
        .eq('user_id', user.id);

      if (error) throw error;

      setSuccess('Skill added!');
      setNewSkill('');
      loadProfile();
      setTimeout(() => setSuccess(''), 2000);
    } catch (err) {
      console.error('Error adding skill:', err);
      setError(err.message);
    }
  };

  const handleRemoveSkill = async (skillName) => {
    try {
      const currentSkills = workerProfile?.skills || [];
      const { error } = await supabase
        .from('workers')
        .update({
          skills: currentSkills.filter((s) => s !== skillName),
        })
        .eq('user_id', user.id);

      if (error) throw error;

      setSuccess('Skill removed!');
      loadProfile();
      setTimeout(() => setSuccess(''), 2000);
    } catch (err) {
      console.error('Error removing skill:', err);
      setError(err.message);
    }
  };

  const handleUpdateSettings = async () => {
    setSaving(true);
    setError('');

    try {
      const { error } = await supabase
        .from('workers')
        .update({
          daily_capacity: settingsForm.dailyCapacity,
          availability: settingsForm.availability,
        })
        .eq('user_id', user.id);

      if (error) throw error;

      setSuccess('Settings updated!');
      setSettingsDialogOpen(false);
      loadProfile();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Error updating settings:', err);
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <>
      <WorkerLayout>
        <Box sx={{ bgcolor: 'background.default', minHeight: '100vh', py: 4 }}>
          <Container maxWidth="lg">
            <Typography variant="h4" fontWeight="bold" gutterBottom>
              My Profile
            </Typography>

            {success && (
              <Alert severity="success" sx={{ mb: 3 }}>
                {success}
              </Alert>
            )}

            {error && (
              <Alert severity="error" sx={{ mb: 3 }}>
                {error}
              </Alert>
            )}

            <Grid container spacing={3}>
              {/* Profile Card */}
              <Grid item xs={12} md={4}>
                <Paper elevation={2} sx={{ p: 3, textAlign: 'center' }}>
                  <Avatar
                    sx={{
                      width: 120,
                      height: 120,
                      mx: 'auto',
                      mb: 2,
                      bgcolor: 'primary.main',
                      fontSize: '3rem',
                    }}
                  >
                    {userProfile?.name?.charAt(0) || 'W'}
                  </Avatar>

                  <Typography variant="h5" fontWeight="bold" gutterBottom>
                    {userProfile?.name || 'Worker'}
                  </Typography>

                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 1,
                      mb: 2,
                    }}
                  >
                    <StarIcon sx={{ color: 'warning.main' }} />
                    <Typography variant="h6">
                      {workerProfile?.rating?.toFixed(1) || '0.0'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      ({workerProfile?.completed_jobs || 0} jobs)
                    </Typography>
                  </Box>

                  <Chip
                    label={
                      workerProfile?.availability ? 'Available' : 'Unavailable'
                    }
                    color={workerProfile?.availability ? 'success' : 'default'}
                    sx={{ mb: 2 }}
                  />

                  <Divider sx={{ my: 2 }} />

                  <Box sx={{ textAlign: 'left' }}>
                    <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                      <PhoneIcon fontSize="small" color="action" />
                      <Typography variant="body2">
                        {userProfile?.phone || 'No phone'}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                      <EmailIcon fontSize="small" color="action" />
                      <Typography variant="body2">
                        {userProfile?.email || 'No email'}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <LocationIcon fontSize="small" color="action" />
                      <Typography variant="body2">
                        Pincode: {workerProfile?.pincode || 'Not set'}
                      </Typography>
                    </Box>
                  </Box>

                  <Button
                    variant="outlined"
                    fullWidth
                    startIcon={<EditIcon />}
                    onClick={() => setEditDialogOpen(true)}
                    sx={{ mt: 3 }}
                  >
                    Edit Profile
                  </Button>

                  <Button
                    variant="outlined"
                    fullWidth
                    startIcon={<SettingsIcon />}
                    onClick={() => setSettingsDialogOpen(true)}
                    sx={{ mt: 1 }}
                  >
                    Settings
                  </Button>
                </Paper>
              </Grid>

              {/* Details Cards */}
              <Grid item xs={12} md={8}>
                {/* Skills Card */}
                <Card sx={{ mb: 3 }}>
                  <CardContent>
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        mb: 2,
                      }}
                    >
                      <Typography variant="h6" fontWeight="bold">
                        Skills
                      </Typography>
                      <Button
                        size="small"
                        startIcon={<AddIcon />}
                        onClick={() => setSkillsDialogOpen(true)}
                      >
                        Manage Skills
                      </Button>
                    </Box>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {workerProfile?.skills?.length > 0 ? (
                        workerProfile.skills.map((skill) => (
                          <Chip key={skill} label={skill} color="primary" />
                        ))
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          No skills added yet
                        </Typography>
                      )}
                    </Box>
                  </CardContent>
                </Card>

                {/* Stats Card */}
                <Card sx={{ mb: 3 }}>
                  <CardContent>
                    <Typography variant="h6" fontWeight="bold" gutterBottom>
                      Statistics
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={6} sm={3}>
                        <Box sx={{ textAlign: 'center' }}>
                          <Typography variant="h4" color="primary">
                            {workerProfile?.completed_jobs || 0}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Completed
                          </Typography>
                        </Box>
                      </Grid>
                      <Grid item xs={6} sm={3}>
                        <Box sx={{ textAlign: 'center' }}>
                          <Typography variant="h4" color="warning.main">
                            {workerProfile?.rating?.toFixed(1) || '0.0'}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Rating
                          </Typography>
                        </Box>
                      </Grid>
                      <Grid item xs={6} sm={3}>
                        <Box sx={{ textAlign: 'center' }}>
                          <Typography variant="h4" color="success.main">
                            {workerProfile?.daily_capacity || 3}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Daily Capacity
                          </Typography>
                        </Box>
                      </Grid>
                      <Grid item xs={6} sm={3}>
                        <Box sx={{ textAlign: 'center' }}>
                          <Typography variant="h4" color="info.main">
                            0
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Active Jobs
                          </Typography>
                        </Box>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>

                {/* Account Info Card */}
                <Card>
                  <CardContent>
                    <Typography variant="h6" fontWeight="bold" gutterBottom>
                      Account Information
                    </Typography>
                    <List>
                      <ListItem>
                        <ListItemText
                          primary="Member Since"
                          secondary={new Date(
                            workerProfile?.created_at
                          ).toLocaleDateString('en-IN', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })}
                        />
                      </ListItem>
                      <Divider />
                      <ListItem>
                        <ListItemText
                          primary="Account Status"
                          secondary={
                            <Chip
                              label={
                                workerProfile?.verification_status || 'Pending'
                              }
                              color={
                                workerProfile?.verification_status ===
                                'verified'
                                  ? 'success'
                                  : 'warning'
                              }
                              size="small"
                            />
                          }
                        />
                      </ListItem>
                    </List>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Container>
        </Box>

        {/* Edit Profile Dialog */}
        <Dialog
          open={editDialogOpen}
          onClose={() => !saving && setEditDialogOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>Edit Profile</DialogTitle>
          <DialogContent>
            <Box
              sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}
            >
              <TextField
                fullWidth
                label="Full Name"
                value={editForm.name}
                onChange={(e) =>
                  setEditForm({ ...editForm, name: e.target.value })
                }
              />
              <TextField
                fullWidth
                label="Phone Number"
                value={editForm.phone}
                onChange={(e) =>
                  setEditForm({ ...editForm, phone: e.target.value })
                }
              />
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={editForm.email}
                onChange={(e) =>
                  setEditForm({ ...editForm, email: e.target.value })
                }
              />
              <TextField
                fullWidth
                label="Pincode"
                value={editForm.pincode}
                onChange={(e) =>
                  setEditForm({ ...editForm, pincode: e.target.value })
                }
                inputProps={{ maxLength: 6 }}
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setEditDialogOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handleEditProfile}
              disabled={saving}
            >
              {saving ? <CircularProgress size={24} /> : 'Save Changes'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Manage Skills Dialog */}
        <Dialog
          open={skillsDialogOpen}
          onClose={() => setSkillsDialogOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>Manage Skills</DialogTitle>
          <DialogContent>
            <Box sx={{ pt: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                Your Skills
              </Typography>
              <List>
                {workerProfile?.skills?.map((skill) => (
                  <ListItem key={skill}>
                    <ListItemText primary={skill} />
                    <ListItemSecondaryAction>
                      <IconButton
                        edge="end"
                        onClick={() => handleRemoveSkill(skill)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </ListItemSecondaryAction>
                  </ListItem>
                ))}
                {(!workerProfile?.skills ||
                  workerProfile.skills.length === 0) && (
                  <Typography variant="body2" color="text.secondary">
                    No skills added yet
                  </Typography>
                )}
              </List>

              <Divider sx={{ my: 2 }} />

              <Typography variant="subtitle2" gutterBottom>
                Add from Categories
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                {skillCategories.map((category) => (
                  <Chip
                    key={category.id}
                    label={`${category.icon} ${category.name}`}
                    onClick={() => handleAddSkill(category.name)}
                    disabled={workerProfile?.skills?.includes(category.name)}
                    variant={
                      workerProfile?.skills?.includes(category.name)
                        ? 'filled'
                        : 'outlined'
                    }
                  />
                ))}
              </Box>

              <Typography variant="subtitle2" gutterBottom>
                Add Custom Skill
              </Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Enter skill name"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyPress={(e) =>
                    e.key === 'Enter' && handleAddSkill(newSkill)
                  }
                />
                <Button
                  variant="outlined"
                  onClick={() => handleAddSkill(newSkill)}
                >
                  Add
                </Button>
              </Box>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setSkillsDialogOpen(false)}>Close</Button>
          </DialogActions>
        </Dialog>

        {/* Settings Dialog */}
        <Dialog
          open={settingsDialogOpen}
          onClose={() => !saving && setSettingsDialogOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>Settings</DialogTitle>
          <DialogContent>
            <Box
              sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 3 }}
            >
              <Box>
                <Typography variant="subtitle2" gutterBottom>
                  Daily Job Capacity
                </Typography>
                <TextField
                  fullWidth
                  type="number"
                  value={settingsForm.dailyCapacity}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      dailyCapacity: parseInt(e.target.value),
                    })
                  }
                  inputProps={{ min: 1, max: 10 }}
                  helperText="Maximum jobs you can handle per day"
                />
              </Box>

              <Box>
                <Typography variant="subtitle2" gutterBottom>
                  Availability Status
                </Typography>
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <Button
                    variant={
                      settingsForm.availability ? 'contained' : 'outlined'
                    }
                    color="success"
                    onClick={() =>
                      setSettingsForm({ ...settingsForm, availability: true })
                    }
                  >
                    Available
                  </Button>
                  <Button
                    variant={
                      !settingsForm.availability ? 'contained' : 'outlined'
                    }
                    color="error"
                    onClick={() =>
                      setSettingsForm({ ...settingsForm, availability: false })
                    }
                  >
                    Unavailable
                  </Button>
                </Box>
              </Box>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button
              onClick={() => setSettingsDialogOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handleUpdateSettings}
              disabled={saving}
            >
              {saving ? <CircularProgress size={24} /> : 'Save Settings'}
            </Button>
          </DialogActions>
        </Dialog>
      </WorkerLayout>
    </>
  );
}

export default ProfilePage;
