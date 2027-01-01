import { useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { activeUserId, currentUser, setCurrentUser } = useAuth();

  const [skills, setSkills] = useState([]);
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [offeredSkillIds, setOfferedSkillIds] = useState([]);
  const [desiredSkillIds, setDesiredSkillIds] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    apiRequest('/skills')
      .then((res) => setSkills(res.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!currentUser) return;
    setBio(currentUser.bio || '');
    setLocation(currentUser.location || '');
    setOfferedSkillIds(currentUser.attributes?.offeredSkillIds || []);
    setDesiredSkillIds(currentUser.attributes?.desiredSkillIds || []);
    setError('');
    setSuccess('');
  }, [currentUser]);

  const toggleSkill = (list, setList, skillId) => {
    setList(list.includes(skillId) ? list.filter((id) => id !== skillId) : [...list, skillId]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!activeUserId) return;

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const res = await apiRequest('/users/me', {
        method: 'PATCH',
        userId: activeUserId,
        body: {
          bio: bio.trim(),
          location: location.trim(),
          attributes: {
            offeredSkillIds,
            desiredSkillIds,
          },
        },
      });
      setCurrentUser(res.data);
      setSuccess('Profile saved.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (!currentUser) return <main><p>Loading profile...</p></main>;

  return (
    <main>
      <h1>My Profile</h1>
      <p>
        <strong>{currentUser.name}</strong> ({currentUser.id}) · Roles: {(currentUser.roles || []).join(', ')}
      </p>

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="profile-location">Location</label><br />
          <input
            id="profile-location"
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Baku, ADA Campus"
          />
        </div>

        <div>
          <label htmlFor="profile-bio">Bio</label><br />
          <textarea
            id="profile-bio"
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell others about what you teach and want to learn"
          />
        </div>

        <fieldset>
          <legend>Skills I Offer</legend>
          {skills.map((skill) => (
            <label key={skill.id} style={{ display: 'inline-block', marginRight: '12px' }}>
              <input
                type="checkbox"
                checked={offeredSkillIds.includes(skill.id)}
                onChange={() => toggleSkill(offeredSkillIds, setOfferedSkillIds, skill.id)}
              />{' '}
              {skill.name}
            </label>
          ))}
        </fieldset>

        <fieldset>
          <legend>Skills I Want to Learn</legend>
          {skills.map((skill) => (
            <label key={skill.id} style={{ display: 'inline-block', marginRight: '12px' }}>
              <input
                type="checkbox"
                checked={desiredSkillIds.includes(skill.id)}
                onChange={() => toggleSkill(desiredSkillIds, setDesiredSkillIds, skill.id)}
              />{' '}
              {skill.name}
            </label>
          ))}
        </fieldset>

        {error && <p role="alert">Error: {error}</p>}
        {success && <p role="status">{success}</p>}

        <button type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Save profile'}
        </button>
      </form>
    </main>
  );
}
