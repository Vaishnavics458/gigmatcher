import React, { useState, useEffect } from 'react';
import {
  Stack,
  Button,
  Typography,
  Box,
  Chip,
  Grid,
  TextField,
  CircularProgress,
  Alert,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import AddIcon from '@mui/icons-material/Add';
import { supabase } from '../../../../services/api/supabase';

function SkillsStep({ data, onChange, onNext, onBack }) {
  const [skillCategories, setSkillCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [customSkill, setCustomSkill] = useState('');

  useEffect(() => {
    loadSkills();
  }, []);

  const loadSkills = async () => {
    try {
      const { data: skills, error } = await supabase
        .from('skill_categories')
        .select('*')
        .order('name');

      if (error) throw error;
      setSkillCategories(skills);
    } catch (err) {
      console.error('Error loading skills:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSkill = (skillName) => {
    const currentSkills = data.skills || [];
    if (currentSkills.includes(skillName)) {
      onChange(
        'skills',
        currentSkills.filter((s) => s !== skillName)
      );
    } else {
      onChange('skills', [...currentSkills, skillName]);
    }
  };

  const handleAddCustomSkill = () => {
    if (customSkill.trim() && !data.skills.includes(customSkill.trim())) {
      onChange('skills', [...data.skills, customSkill.trim()]);
      setCustomSkill('');
    }
  };

  const handleSubmit = () => {
    if (data.skills.length === 0) {
      alert('Please select at least one skill');
      return;
    }
    onNext();
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Stack spacing={3}>
      <Typography variant="h6" gutterBottom>
        Select Your Skills
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Choose all skills you can provide (minimum 1 required)
      </Typography>

      {data.skills.length > 0 && (
        <Alert severity="success">
          {data.skills.length} skill{data.skills.length > 1 ? 's' : ''} selected
        </Alert>
      )}

      <Grid container spacing={2}>
        {skillCategories.map((category) => (
          <Grid item xs={12} sm={6} md={4} key={category.id}>
            <Chip
              label={`${category.icon} ${category.name}`}
              onClick={() => handleToggleSkill(category.name)}
              color={
                data.skills.includes(category.name) ? 'primary' : 'default'
              }
              variant={
                data.skills.includes(category.name) ? 'filled' : 'outlined'
              }
              sx={{ width: '100%', py: 2, fontSize: '1rem' }}
            />
          </Grid>
        ))}
      </Grid>

      <Box>
        <Typography variant="body2" gutterBottom fontWeight="600">
          Add Custom Skill (Optional)
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <TextField
            fullWidth
            placeholder="e.g., Solar Panel Installation"
            value={customSkill}
            onChange={(e) => setCustomSkill(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleAddCustomSkill()}
          />
          <Button
            variant="outlined"
            onClick={handleAddCustomSkill}
            startIcon={<AddIcon />}
          >
            Add
          </Button>
        </Box>
      </Box>

      {data.skills.length > 0 && (
        <Box>
          <Typography variant="body2" gutterBottom fontWeight="600">
            Selected Skills:
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {data.skills.map((skill) => (
              <Chip
                key={skill}
                label={skill}
                onDelete={() => handleToggleSkill(skill)}
                color="primary"
              />
            ))}
          </Box>
        </Box>
      )}

      <Stack direction="row" spacing={2}>
        <Button
          variant="outlined"
          onClick={onBack}
          startIcon={<ArrowBackIcon />}
          fullWidth
        >
          Back
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          endIcon={<ArrowForwardIcon />}
          fullWidth
          disabled={data.skills.length === 0}
        >
          Continue
        </Button>
      </Stack>
    </Stack>
  );
}

export default SkillsStep;
