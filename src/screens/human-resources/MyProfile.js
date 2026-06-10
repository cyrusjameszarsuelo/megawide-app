import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ImageBackground,
  RefreshControl,
  Platform,
} from 'react-native';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import colors from '../../theme';
import { mockProfile } from '../../data/mockProfileData';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../../contexts/AuthContext';
import { useUserProfile } from './profile/useUserProfile';
import { useOrganizationEmployees } from './profile/useOrganizationEmployees';
import { API_URL } from '../../config';

const Tab = createMaterialTopTabNavigator();
const DEFAULT_PROFILE_EMAIL = 'bjhu@megawide.com.ph';

function ProfilePillTabBar({ state, navigation }) {
  return (
    <View style={styles.pillBarWrap}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.pillBarContent}
      >
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;

          const label = (() => {
            const words = String(route.name || '').trim().split(/\s+/).filter(Boolean);
            if (words.length === 2) return `${words[0]}\n${words[1]}`;
            return String(route.name || '');
          })();

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <TouchableOpacity
              key={route.key}
              onPress={onPress}
              activeOpacity={0.9}
              style={[styles.pillTab, isFocused && styles.pillTabActive]}
            >
              <Text style={[styles.pillTabText, isFocused && styles.pillTabTextActive]} numberOfLines={2}>
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

function EmployeeAvatar({ name, imageUrl }) {
  const [failed, setFailed] = useState(false);

  const initials = useMemo(() => {
    const safeName = String(name || '').trim();
    if (!safeName) return '??';
    return safeName
      .split(' ')
      .filter(Boolean)
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  }, [name]);

  const showImage = !!(imageUrl && !failed);

  return (
    <View style={styles.employeeAvatar}>
      {showImage ? (
        <Image
          source={{ uri: imageUrl }}
          style={styles.employeeAvatarImage}
          onError={() => setFailed(true)}
        />
      ) : (
        <Text style={styles.teamMemberAvatarText}>{initials}</Text>
      )}
    </View>
  );
}

const EmployeeRow = React.memo(function EmployeeRow({ item }) {
  return (
    <TouchableOpacity style={styles.teamMemberCard} activeOpacity={0.85}>
      <EmployeeAvatar name={item.name} imageUrl={item.imageUrl} />
      <View style={styles.teamMemberInfo}>
        <Text style={styles.teamMemberName} numberOfLines={1}>{item.name}</Text>
        {!!item.position && <Text style={styles.teamMemberPosition} numberOfLines={1}>{item.position}</Text>}
        {!!item.department && <Text style={styles.allEmployeesMeta} numberOfLines={1}>{item.department}</Text>}
      </View>
    </TouchableOpacity>
  );
});

function AllEmployeesTab({ employees, refreshing, onRefresh }) {
  return (
    <ScrollView
      style={styles.tabContent}
      showsVerticalScrollIndicator={false}
      nestedScrollEnabled={true}
      contentContainerStyle={{ flexGrow: 1 }}
      refreshControl={
        onRefresh
          ? (
            <RefreshControl
              refreshing={!!refreshing}
              onRefresh={onRefresh}
              tintColor={colors.primary}
            />
          )
          : null
      }
    >
      <View style={styles.allEmployeesHeaderRow}>
        <Text style={styles.allEmployeesTitle}>Employees</Text>
        <Text style={styles.allEmployeesCount}>{employees.length}</Text>
      </View>

      {employees.length === 0 ? (
        <Text style={styles.emptyStateText}>No employees available offline yet.</Text>
      ) : (
        employees.map((item) => (
          <EmployeeRow key={String(item.id)} item={item} />
        ))
      )}
    </ScrollView>
  );
}

function DirectReportingTab({ profile, refreshing, onRefresh }) {
  return (
    <ScrollView
      style={styles.tabContent}
      showsVerticalScrollIndicator={false}
      nestedScrollEnabled={true}
      contentContainerStyle={{ flexGrow: 1 }}
    >
      <TeamSection
        directReports={(profile && Array.isArray(profile.team_members)) ? profile.team_members : []}
        indirectReports={(profile && Array.isArray(profile.indirect_reports)) ? profile.indirect_reports : []}
      />
    </ScrollView>
  );
}

// ========== Profile Header Component ==========
function ProfileHeader({ profile }) {
  const getInitials = (name) => {
    if (!name) return '??';
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const about = profile?.about || {};
  const phone = about?.phone_number || profile?.phone_number || '';
  const email = about?.email || about?.work_email || about?.email_address || profile?.email || '';
  const location = [about?.current_address_city, about?.current_address_region]
    .filter(Boolean)
    .join(', ');
  const employeeId = about?.employee_id || profile?.employee_id || '';

  const headerImageSource = profile?.profile_picture
    ? { uri: profile.profile_picture }
    : require('../../../assets/images/bg-image.png');

  return (
    <View style={styles.profileHeaderWrap}>
      <ImageBackground
        source={headerImageSource}
        style={styles.profileHeaderCard}
        imageStyle={styles.profileHeaderImage}
        resizeMode="cover"
      >
        <View style={styles.profileHeaderTopRow}>
          <View style={styles.profileHeaderInitialWrap}>
            <Text style={styles.profileHeaderInitialText}>{getInitials(profile.full_name)}</Text>
          </View>

          <View style={styles.profileHeaderActions}>
            <TouchableOpacity
              style={styles.headerActionButton}
              onPress={() => alert('Edit functionality coming soon')}
              activeOpacity={0.85}
            >
              <MaterialIcons name="edit" size={18} color="#fff" />
              <Text style={styles.headerActionText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.headerActionButton}
              onPress={() => alert('Download functionality coming soon')}
              activeOpacity={0.85}
            >
              <MaterialIcons name="download" size={18} color="#fff" />
              <Text style={styles.headerActionText}>PDF</Text>
            </TouchableOpacity>
          </View>
        </View>

        <LinearGradient
          colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.25)', 'rgba(0,0,0,0.78)']}
          locations={[0, 0.45, 1]}
          style={styles.profileHeaderBottomShade}
        >
          <View style={styles.profileHeaderBottomContent}>
            <Text style={styles.profileHeaderName} numberOfLines={2}>
              {profile.full_name}
            </Text>

            <Text style={styles.profileHeaderRole} numberOfLines={2}>
              {profile.position}
            </Text>
            {!!profile.department && (
              <Text style={styles.profileHeaderDept} numberOfLines={1}>
                {profile.department}
              </Text>
            )}

            <View style={styles.profileHeaderMetaRow}>
              <View style={styles.profileHeaderMetaItem}>
                <MaterialIcons name="call" size={14} color="#fff" />
                <Text style={styles.profileHeaderMetaText} numberOfLines={1}>
                  {phone || '-'}
                </Text>
              </View>
              <View style={styles.profileHeaderMetaItem}>
                <MaterialIcons name="mail" size={14} color="#fff" />
                <Text style={styles.profileHeaderMetaText} numberOfLines={1}>
                  {email || '—'}
                </Text>
              </View>
              <View style={styles.profileHeaderMetaItem}>
                <MaterialIcons name="place" size={14} color="#fff" />
                <Text style={styles.profileHeaderMetaText} numberOfLines={1}>
                  {location || 'San Juan City, Metro Manila'}
                </Text>
              </View>
            </View>

            {!!employeeId && (
              <View style={styles.profileHeaderIdPill}>
                <Text style={styles.profileHeaderIdText}>ID #00{employeeId}</Text>
              </View>
            )}
          </View>
        </LinearGradient>
      </ImageBackground>
    </View>
  );
}

// ========== Team Section Component ==========
function TeamSection({ directReports, indirectReports }) {
  const [isDirectExpanded, setIsDirectExpanded] = useState(false);
  const [isIndirectExpanded, setIsIndirectExpanded] = useState(false);

  const renderTeamMember = (member) => (
    <TouchableOpacity key={member.id} style={styles.teamMemberCard}>
      <View style={styles.teamMemberAvatar}>
        <Text style={styles.teamMemberAvatarText}>
          {member.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
        </Text>
      </View>
      <View style={styles.teamMemberInfo}>
        <Text style={styles.teamMemberName}>{member.name}</Text>
        <Text style={styles.teamMemberPosition}>{member.position}</Text>
      </View>
    </TouchableOpacity>
  );

  if (!directReports?.length && !indirectReports?.length) {
    return null;
  }

  return (
    <View style={styles.teamSection}>
      {directReports?.length > 0 && (
        <View style={styles.teamSubsection}>
          <TouchableOpacity
            style={styles.teamHeader}
            onPress={() => setIsDirectExpanded(!isDirectExpanded)}
          >
            <Text style={styles.teamHeaderTitle}>Direct Reports ({directReports.length})</Text>
            <MaterialIcons
              name={isDirectExpanded ? "expand-less" : "expand-more"}
              size={24}
              color={colors.darkGray}
            />
          </TouchableOpacity>
          {isDirectExpanded && (
            <View style={styles.teamMembersList}>
              {directReports.map(renderTeamMember)}
            </View>
          )}
        </View>
      )}

      {indirectReports?.length > 0 && (
        <View style={styles.teamSubsection}>
          <TouchableOpacity
            style={styles.teamHeader}
            onPress={() => setIsIndirectExpanded(!isIndirectExpanded)}
          >
            <Text style={styles.teamHeaderTitle}>Indirect Reports ({indirectReports.length})</Text>
            <MaterialIcons
              name={isIndirectExpanded ? "expand-less" : "expand-more"}
              size={24}
              color={colors.darkGray}
            />
          </TouchableOpacity>
          {isIndirectExpanded && (
            <View style={styles.teamMembersList}>
              {indirectReports.map(renderTeamMember)}
            </View>
          )}
        </View>
      )}
    </View>
  );
}

// ========== Collapsible Card Component ==========
function CollapsibleCard({ title, children, defaultExpanded = false, icon, expanded, onToggle }) {
  const [isExpandedInternal, setIsExpandedInternal] = useState(defaultExpanded);
  const isControlled = typeof expanded === 'boolean' && typeof onToggle === 'function';
  const isExpanded = isControlled ? expanded : isExpandedInternal;

  const handleToggle = () => {
    if (isControlled) onToggle(!isExpanded);
    else setIsExpandedInternal(!isExpandedInternal);
  };

  return (
    <View style={styles.collapsibleCard}>
      <TouchableOpacity
        style={styles.collapsibleHeader}
        onPress={handleToggle}
      >
        <View style={styles.collapsibleHeaderLeft}>
          {icon && <MaterialIcons name={icon} size={20} color={colors.primary} style={{ marginRight: 8 }} />}
          <Text style={styles.collapsibleTitle}>{title}</Text>
        </View>
        <MaterialIcons
          name={isExpanded ? "expand-less" : "expand-more"}
          size={24}
          color={colors.darkGray}
        />
      </TouchableOpacity>
      {isExpanded && (
        <View style={styles.collapsibleContent}>
          {children}
        </View>
      )}
    </View>
  );
}

// ========== Info Field Component ==========
function InfoField({ label, value, fullWidth = false }) {
  return (
    <View style={fullWidth ? styles.infoFieldFullWidth : styles.infoField}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value || 'N/A'}</Text>
    </View>
  );
}

// ========== About Tab Component ==========
function AboutTab({ profile, refreshing, onRefresh }) {
  const about = (profile && profile.about && typeof profile.about === 'object') ? profile.about : {};

  const CARD_KEYS = [
    'personal',
    'interests',
    'skills',
    'education',
    'licenses',
    'megawide',
    'previous',
    'technical',
    'language',
  ];
  const [expandedCards, setExpandedCards] = useState(new Set(['personal']));
  const allExpanded = CARD_KEYS.every((k) => expandedCards.has(k));

  const toggleCard = (key, nextExpanded) => {
    setExpandedCards((prev) => {
      const next = new Set(prev);
      if (nextExpanded) next.add(key);
      else next.delete(key);
      return next;
    });
  };

  const toggleExpandAllCards = () => {
    setExpandedCards(allExpanded ? new Set() : new Set(CARD_KEYS));
  };

  const calculateAge = (birthdate) => {
    if (!birthdate) return 'N/A';
    const today = new Date();
    const birth = new Date(birthdate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  return (
    <ScrollView
      style={styles.tabContent}
      showsVerticalScrollIndicator={false}
      nestedScrollEnabled={true}
      contentContainerStyle={{ flexGrow: 1 }}
      refreshControl={
        onRefresh
          ? (
            <RefreshControl
              refreshing={!!refreshing}
              onRefresh={onRefresh}
              tintColor={colors.primary}
            />
          )
          : null
      }
    >
      <View style={styles.aboutActionsRow}>
        <TouchableOpacity
          onPress={toggleExpandAllCards}
          activeOpacity={0.85}
          style={[
            styles.aboutExpandAllButton,
            allExpanded
              ? styles.aboutExpandAllButtonCollapse
              : styles.aboutExpandAllButtonExpand,
          ]}
        >
          <MaterialIcons
            name={allExpanded ? 'unfold-less' : 'unfold-more'}
            size={18}
            color="#fff"
            style={styles.aboutExpandAllButtonIcon}
          />
          <Text style={styles.aboutExpandAllButtonText}>
            {allExpanded ? 'Collapse All' : 'Expand All'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Personal Information */}
      <CollapsibleCard
        title="Personal Information"
        icon="person"
        expanded={expandedCards.has('personal')}
        onToggle={(next) => toggleCard('personal', next)}
      >
        <View style={styles.infoGrid}>
          <InfoField label="Employee ID" value={about.employee_id} />
          <InfoField label="Nickname" value={about.nickname} />
          <InfoField label="Birth Date" value={about.birthdate} />
          <InfoField label="Age" value={calculateAge(about.birthdate)} />
          <InfoField label="Gender" value={about.gender} />
          <InfoField label="Civil Status" value={about.civil_status} />
          <InfoField label="Phone Number" value={about.phone_number} />
          <InfoField label="Blood Type" value={about.blood_type} />
          <InfoField label="Citizenship" value={about.citizenship} />
          <InfoField label="Birth Place" value={about.birth_place} />
        </View>

        <Text style={styles.subsectionTitle}>Emergency Contact</Text>
        <View style={styles.infoGrid}>
          <InfoField label="Contact Name" value={about.emergency_contact_name} />
          <InfoField label="Relationship" value={about.relationship_to_employee} />
          <InfoField label="Contact Number" value={about.emergency_contact_number} />
        </View>

        <Text style={styles.subsectionTitle}>Current Address</Text>
        <View style={styles.infoGrid}>
          <InfoField label="Street" value={about.current_address_street} />
          <InfoField label="City" value={about.current_address_city} />
          <InfoField label="Region" value={about.current_address_region} />
          <InfoField label="Zip Code" value={about.current_address_zip_code} />
        </View>

        <Text style={styles.subsectionTitle}>Permanent Address</Text>
        <View style={styles.infoGrid}>
          <InfoField label="Street" value={about.permanent_address_street} />
          <InfoField label="City" value={about.permanent_address_city} />
          <InfoField label="Region" value={about.permanent_address_region} />
          <InfoField label="Zip Code" value={about.permanent_address_zip_code} />
        </View>
      </CollapsibleCard>

      {/* Interests */}
      <CollapsibleCard
        title="Interests"
        icon="favorite"
        expanded={expandedCards.has('interests')}
        onToggle={(next) => toggleCard('interests', next)}
      >
        {about.interests?.length > 0 ? (
          <View style={styles.tagContainer}>
            {about.interests.map((interest, index) => (
              <View key={index} style={styles.tag}>
                <Text style={styles.tagText}>{interest}</Text>
              </View>
            ))}
          </View>
        ) : (
          <Text style={styles.emptyState}>No interests added</Text>
        )}
      </CollapsibleCard>

      {/* Skills */}
      <CollapsibleCard
        title="Skills"
        icon="build"
        expanded={expandedCards.has('skills')}
        onToggle={(next) => toggleCard('skills', next)}
      >
        {about.skills?.length > 0 ? (
          <View style={styles.tagContainer}>
            {about.skills.map((skill, index) => (
              <View key={index} style={styles.tag}>
                <Text style={styles.tagText}>{skill}</Text>
              </View>
            ))}
          </View>
        ) : (
          <Text style={styles.emptyState}>No skills added</Text>
        )}
      </CollapsibleCard>

      {/* Educational Background */}
      <CollapsibleCard
        title="Educational Background"
        icon="school"
        expanded={expandedCards.has('education')}
        onToggle={(next) => toggleCard('education', next)}
      >
        {about.educational_backgrounds?.length > 0 ? (
          about.educational_backgrounds.map((edu, index) => (
            <View key={index} style={styles.listCard}>
              <View style={styles.infoGrid}>
                <InfoField label="Education Level" value={edu.education_level} />
                <InfoField label="School" value={edu.school_attended} />
                <InfoField label="Degree/Program" value={edu.degree_program_course} />
                <InfoField label="Achievements" value={edu.academic_achievements} fullWidth />
                <InfoField label="Period" value={`${edu.year_started} - ${edu.year_ended || 'Present'}`} />
              </View>
            </View>
          ))
        ) : (
          <Text style={styles.emptyState}>No educational background added</Text>
        )}
      </CollapsibleCard>

      {/* Licenses & Certifications */}
      <CollapsibleCard
        title="Licenses & Certifications"
        icon="card-membership"
        expanded={expandedCards.has('licenses')}
        onToggle={(next) => toggleCard('licenses', next)}
      >
        {about.licenses_certifications?.length > 0 ? (
          about.licenses_certifications.map((cert, index) => (
            <View key={index} style={styles.listCard}>
              <View style={styles.infoGrid}>
                <InfoField label="Name" value={cert.license_certification_name} />
                <InfoField label="Issuing Organization" value={cert.issuing_organization} />
                <InfoField label="License Number" value={cert.license_certification_number} />
                <InfoField label="Date Issued" value={cert.date_issued} />
                <InfoField
                  label="Expiration"
                  value={cert.non_expiring ? 'Non-Expiring' : cert.date_of_expiration}
                />
              </View>
            </View>
          ))
        ) : (
          <Text style={styles.emptyState}>No licenses or certifications added</Text>
        )}
      </CollapsibleCard>

      {/* Megawide Work Experience */}
      <CollapsibleCard
        title="Megawide Work Experience"
        icon="work"
        expanded={expandedCards.has('megawide')}
        onToggle={(next) => toggleCard('megawide', next)}
      >
        {about.megawide_work_experience ? (
          <View>
            <View style={styles.listCard}>
              <View style={styles.infoGrid}>
                <InfoField label="Job Title" value={about.megawide_work_experience.job_title} />
                <InfoField label="Department" value={about.megawide_work_experience.department} />
                <InfoField label="Unit" value={about.megawide_work_experience.unit} />
                <InfoField label="Job Level" value={about.megawide_work_experience.job_level} />
                <InfoField label="Employment Status" value={about.megawide_work_experience.employment_status} />
                <InfoField label="Start Date" value={about.megawide_work_experience.current_role_start_date} />
                <InfoField
                  label="End Date"
                  value={about.megawide_work_experience.is_current ? 'Currently Working' : 'N/A'}
                />
              </View>
            </View>

            {about.megawide_work_experience.previous_assignments?.length > 0 && (
              <>
                <Text style={styles.subsectionTitle}>Previous Assignments</Text>
                {about.megawide_work_experience.previous_assignments.map((assignment, index) => (
                  <View key={index} style={styles.listCard}>
                    <View style={styles.infoGrid}>
                      <InfoField label="Position" value={assignment.position} />
                      <InfoField label="Department" value={assignment.department} />
                      <InfoField
                        label="Period"
                        value={`${assignment.start_date} - ${assignment.end_date}`}
                      />
                    </View>
                  </View>
                ))}
              </>
            )}
          </View>
        ) : (
          <Text style={styles.emptyState}>No Megawide work experience</Text>
        )}
      </CollapsibleCard>

      {/* Previous Work Experience */}
      <CollapsibleCard
        title="Previous Work Experience"
        icon="business-center"
        expanded={expandedCards.has('previous')}
        onToggle={(next) => toggleCard('previous', next)}
      >
        {about.previous_work_experiences?.length > 0 ? (
          about.previous_work_experiences.map((exp, index) => (
            <View key={index} style={styles.listCard}>
              <View style={styles.infoGrid}>
                <InfoField label="Company" value={exp.company_name} />
                <InfoField label="Job Title" value={exp.job_title} />
                <InfoField label="Location" value={exp.location} />
                <InfoField
                  label="Period"
                  value={`${exp.start_date} - ${exp.end_date}`}
                />
                <InfoField label="Responsibilities" value={exp.responsibilities} fullWidth />
              </View>
            </View>
          ))
        ) : (
          <Text style={styles.emptyState}>No previous work experience</Text>
        )}
      </CollapsibleCard>

      {/* Technical Proficiencies */}
      <CollapsibleCard
        title="Technical Proficiencies"
        icon="code"
        expanded={expandedCards.has('technical')}
        onToggle={(next) => toggleCard('technical', next)}
      >
        {about.technical_proficiencies?.length > 0 ? (
          about.technical_proficiencies.map((tech, index) => (
            <View key={index} style={styles.proficiencyItem}>
              <Text style={styles.proficiencyName}>{tech.tool_technology}</Text>
              <View style={[styles.proficiencyBadge, styles[`proficiency${tech.proficiency_level}`]]}>
                <Text style={styles.proficiencyLevel}>{tech.proficiency_level}</Text>
              </View>
            </View>
          ))
        ) : (
          <Text style={styles.emptyState}>No technical proficiencies added</Text>
        )}
      </CollapsibleCard>

      {/* Language Proficiencies */}
      <CollapsibleCard
        title="Language Proficiencies"
        icon="language"
        expanded={expandedCards.has('language')}
        onToggle={(next) => toggleCard('language', next)}
      >
        {about.language_proficiencies?.length > 0 ? (
          about.language_proficiencies.map((lang, index) => (
            <View key={index} style={styles.proficiencyItem}>
              <Text style={styles.proficiencyName}>{lang.language}</Text>
              <View style={[styles.proficiencyBadge, styles[`proficiency${lang.proficiency_level}`]]}>
                <Text style={styles.proficiencyLevel}>{lang.proficiency_level}</Text>
              </View>
            </View>
          ))
        ) : (
          <Text style={styles.emptyState}>No language proficiencies added</Text>
        )}
      </CollapsibleCard>

      <View style={{ height: 20 }} />
    </ScrollView>
  );
}

// ========== Job Profile Tab Component ==========
function JobProfileTab({ profile, refreshing, onRefresh }) {
  const job_profile = (profile && profile.job_profile && typeof profile.job_profile === 'object') ? profile.job_profile : {};
  const [expandAllKRAs, setExpandAllKRAs] = useState(false);
  const [expandedKRAs, setExpandedKRAs] = useState(new Set());

  const toggleKRA = (index) => {
    const newExpanded = new Set(expandedKRAs);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedKRAs(newExpanded);
  };

  const toggleExpandAll = () => {
    if (expandAllKRAs) {
      setExpandedKRAs(new Set());
    } else {
      const items = Array.isArray(job_profile.job_descriptions) ? job_profile.job_descriptions : [];
      const allIndices = new Set(items.map((_, i) => i));
      setExpandedKRAs(allIndices);
    }
    setExpandAllKRAs(!expandAllKRAs);
  };

  return (
    <ScrollView
      style={styles.tabContent}
      showsVerticalScrollIndicator={false}
      nestedScrollEnabled={true}
      contentContainerStyle={{ flexGrow: 1 }}
      refreshControl={
        onRefresh
          ? (
            <RefreshControl
              refreshing={!!refreshing}
              onRefresh={onRefresh}
              tintColor={colors.primary}
            />
          )
          : null
      }
    >
      {/* Job Profile Header */}
      <View style={styles.jobProfileHeader}>
        <Text style={styles.jobProfileTitle}>{job_profile.position || '—'}</Text>
        <Text style={styles.jobProfileMeta}>{job_profile.department || '—'}</Text>
        <Text style={styles.jobProfileMeta}>{job_profile.level || '—'}</Text>
        <Text style={styles.jobProfileMeta}>
          Reports To: {job_profile.reporting_to?.name || job_profile.reporting_to || '—'}
        </Text>
      </View>

      {/* Job Purpose */}
      <View style={styles.jobPurposeSection}>
        <Text style={styles.jobPurposeTitle}>Job Purpose</Text>
        <Text style={styles.jobPurposeText}>{job_profile.job_purpose || '—'}</Text>
      </View>

      {/* Job Descriptions/KRAs */}
      <ScrollView style={styles.krasSection}>
        <View style={styles.krasSectionHeader}>
          <Text style={styles.krasSectionTitle}>Key Result Areas</Text>
          <TouchableOpacity onPress={toggleExpandAll}>
            <Text style={styles.expandAllButton}>
              {expandAllKRAs ? 'Collapse All' : 'Expand All'}
            </Text>
          </TouchableOpacity>
        </View>

        {(Array.isArray(job_profile.job_descriptions) ? job_profile.job_descriptions : []).map((kra, index) => (
          <View key={index} style={styles.kraCard}>
            <TouchableOpacity
              style={styles.kraHeader}
              onPress={() => toggleKRA(index)}
            >
              <View style={styles.kraHeaderLeft}>
                <View style={styles.kraNumber}>
                  <Text style={styles.kraNumberText}>{kra.kra_number}</Text>
                </View>
                <Text style={styles.kraTitle}>{kra.title}</Text>
              </View>
              <MaterialIcons
                name={expandedKRAs.has(index) ? "expand-less" : "expand-more"}
                size={24}
                color={colors.darkGray}
              />
            </TouchableOpacity>

            {expandedKRAs.has(index) && (
              <View style={styles.kraContent}>
                <Text style={styles.kraLabel}>Description:</Text>
                <Text style={styles.kraText}>{kra.description}</Text>

                <Text style={styles.kraLabel}>Expected Outputs:</Text>
                {(Array.isArray(kra.outputs) ? kra.outputs : []).map((output, i) => (
                  <Text key={i} style={styles.kraListItem}>• {output}</Text>
                ))}

                <Text style={styles.kraLabel}>Performance Indicators:</Text>
                {(Array.isArray(kra.indicators) ? kra.indicators : []).map((indicator, i) => (
                  <Text key={i} style={styles.kraListItem}>• {indicator}</Text>
                ))}
              </View>
            )}
          </View>
        ))}
      </ScrollView>

      {/* Performance Standards */}
      <CollapsibleCard title="Performance Standards" icon="star">
        {(Array.isArray(job_profile.job_performance_standards) ? job_profile.job_performance_standards : []).map((standard, index) => (
          <Text key={index} style={styles.bulletItem}>• {standard}</Text>
        ))}
      </CollapsibleCard>

      {/* Job Specifications */}
      <CollapsibleCard title="Job Specifications" icon="description">
        <InfoField label="Education" value={job_profile.job_specifications?.education} />
        <InfoField label="Experience" value={job_profile.job_specifications?.experience} />

        <Text style={styles.subsectionTitle}>Technical Skills</Text>
        {(Array.isArray(job_profile.job_specifications?.technical_skills) ? job_profile.job_specifications.technical_skills : []).map((skill, index) => (
          <Text key={index} style={styles.bulletItem}>• {skill}</Text>
        ))}

        <Text style={styles.subsectionTitle}>Behavioral Competencies</Text>
        {(Array.isArray(job_profile.job_specifications?.behavioral_competencies) ? job_profile.job_specifications.behavioral_competencies : []).map((comp, index) => (
          <Text key={index} style={styles.bulletItem}>• {comp}</Text>
        ))}
      </CollapsibleCard>

      {/* Reporting Relationships */}
      <CollapsibleCard title="Reporting Relationships" icon="account-tree">
        {job_profile.reporting_relationships?.direct_reports?.length > 0 && (
          <>
            <Text style={styles.subsectionTitle}>Direct Reports</Text>
            {job_profile.reporting_relationships.direct_reports.map((report, index) => (
              <Text key={index} style={styles.bulletItem}>• {report}</Text>
            ))}
          </>
        )}

        {job_profile.reporting_relationships?.indirect_reports?.length > 0 && (
          <>
            <Text style={styles.subsectionTitle}>Indirect Reports</Text>
            {job_profile.reporting_relationships.indirect_reports.map((report, index) => (
              <Text key={index} style={styles.bulletItem}>• {report}</Text>
            ))}
          </>
        )}

        {job_profile.reporting_relationships?.matrix_reports?.length > 0 && (
          <>
            <Text style={styles.subsectionTitle}>Matrix Reports</Text>
            {job_profile.reporting_relationships.matrix_reports.map((report, index) => (
              <Text key={index} style={styles.bulletItem}>• {report}</Text>
            ))}
          </>
        )}
      </CollapsibleCard>

      {/* Levels of Authority */}
      <CollapsibleCard title="Levels of Authority" icon="gavel">
        {(Array.isArray(job_profile.levels_of_authority) ? job_profile.levels_of_authority : []).map((authority, index) => (
          <Text key={index} style={styles.bulletItem}>• {authority}</Text>
        ))}
      </CollapsibleCard>

      <View style={{ height: 20 }} />
    </ScrollView>
  );
}

// ========== Performance Management Tab Component ==========
function PerformanceTab({ profile, refreshing, onRefresh }) {
  const performanceRaw = (profile && profile.performance && typeof profile.performance === 'object')
    ? profile.performance
    : {};
  const performanceAreas = Array.isArray(performanceRaw.performance_areas)
    ? performanceRaw.performance_areas
    : [];
  const performance = {
    ...performanceRaw,
    performance_areas: performanceAreas,
  };
  const [expandedAreas, setExpandedAreas] = useState(new Set());

  const getRatingColor = (rating) => {
    const numRating = parseFloat(rating);
    if (!Number.isFinite(numRating)) return colors.lightGray;
    if (numRating >= 4.5) return '#10b981'; // Green
    if (numRating >= 3.5) return '#3b82f6'; // Blue
    if (numRating >= 2.5) return '#f59e0b'; // Yellow
    if (numRating >= 1.5) return '#f97316'; // Orange
    return '#ef4444'; // Red
  };

  const getRatingLabel = (rating) => {
    const numRating = parseFloat(rating);
    if (!Number.isFinite(numRating)) return 'N/A';
    if (numRating >= 4.5) return 'Exceptional';
    if (numRating >= 3.5) return 'Exceeds';
    if (numRating >= 2.5) return 'Meets';
    if (numRating >= 1.5) return 'Needs Improvement';
    return 'Unsatisfactory';
  };

  const toggleArea = (index) => {
    const newExpanded = new Set(expandedAreas);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedAreas(newExpanded);
  };

  return (
    <ScrollView
      style={styles.tabContent}
      showsVerticalScrollIndicator={false}
      nestedScrollEnabled={true}
      contentContainerStyle={{ flexGrow: 1 }}
      refreshControl={
        onRefresh
          ? (
            <RefreshControl
              refreshing={!!refreshing}
              onRefresh={onRefresh}
              tintColor={colors.primary}
            />
          )
          : null
      }
    >
      {/* Overall Rating Card */}
      <View style={styles.overallRatingCard}>
        <Text style={styles.overallRatingLabel}>Overall Performance Rating</Text>
        <View style={styles.overallRatingContent}>
          <Text style={[styles.overallRatingNumber, { color: getRatingColor(performance.overall_rating) }]}>
            {performance.overall_rating || '—'}
          </Text>
          <View>
            <Text style={styles.overallRatingDescription}>{performance.rating_description || '—'}</Text>
            <Text style={styles.overallRatingPeriod}>Performance Period: {performance.performance_period || '—'}</Text>
          </View>
        </View>
      </View>

      {/* Performance Areas */}
      <Text style={styles.sectionTitle}>Performance Areas</Text>
      {performance.performance_areas.map((area, index) => (
        <View key={index} style={styles.performanceAreaCard}>
          <TouchableOpacity
            style={styles.performanceAreaHeader}
            onPress={() => toggleArea(index)}
          >
            <View style={styles.performanceAreaHeaderLeft}>
              <Text style={styles.performanceAreaTitle}>{area.performance_area}</Text>
              <Text style={styles.performanceAreaWeight}>Weight: {area.weight}</Text>
            </View>
            <MaterialIcons
              name={expandedAreas.has(index) ? "expand-less" : "expand-more"}
              size={24}
              color={colors.darkGray}
            />
          </TouchableOpacity>

          <View style={styles.performanceAreaSummary}>
            <View style={styles.ratingItem}>
              <Text style={styles.ratingLabel}>Actual</Text>
              <View style={[styles.ratingBadge, { backgroundColor: getRatingColor(area.actual_rating) }]}>
                <Text style={styles.ratingValue}>{area.actual_rating}</Text>
              </View>
            </View>
            <View style={styles.ratingItem}>
              <Text style={styles.ratingLabel}>Calculated</Text>
              <View style={[styles.ratingBadge, { backgroundColor: getRatingColor(area.calculated_rating) }]}>
                <Text style={styles.ratingValue}>{area.calculated_rating}</Text>
              </View>
            </View>
            <View style={styles.ratingItem}>
              <Text style={styles.ratingLabel}>Calibrated</Text>
              <View style={[styles.ratingBadge, { backgroundColor: getRatingColor(area.calibrated_rating) }]}>
                <Text style={styles.ratingValue}>{area.calibrated_rating}</Text>
              </View>
            </View>
          </View>

          {expandedAreas.has(index) && (
            <View style={styles.performanceObjectives}>
              <Text style={styles.objectivesTitle}>Objectives</Text>
              {(Array.isArray(area.objectives) ? area.objectives : []).map((obj, objIndex) => (
                <View key={objIndex} style={styles.objectiveCard}>
                  <Text style={styles.objectiveDescription}>{obj.description}</Text>
                  <Text style={styles.objectiveWeight}>Weight: {obj.weight}</Text>
                  <View style={styles.objectiveRatings}>
                    <View style={styles.objectiveRatingItem}>
                      <Text style={styles.objectiveRatingLabel}>Actual:</Text>
                      <Text style={[styles.objectiveRatingValue, { color: getRatingColor(obj.actual_rating) }]}>
                        {obj.actual_rating}
                      </Text>
                    </View>
                    <View style={styles.objectiveRatingItem}>
                      <Text style={styles.objectiveRatingLabel}>Calculated:</Text>
                      <Text style={[styles.objectiveRatingValue, { color: getRatingColor(obj.calculated_rating) }]}>
                        {obj.calculated_rating}
                      </Text>
                    </View>
                    <View style={styles.objectiveRatingItem}>
                      <Text style={styles.objectiveRatingLabel}>Calibrated:</Text>
                      <Text style={[styles.objectiveRatingValue, { color: getRatingColor(obj.calibrated_rating) }]}>
                        {obj.calibrated_rating}
                      </Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>
      ))}

      {/* Summary Footer */}
      <View style={styles.performanceSummary}>
        <Text style={styles.summaryTitle}>Summary</Text>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Total Weight:</Text>
          <Text style={styles.summaryValue}>100%</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Overall Rating:</Text>
          <Text style={[styles.summaryValue, { color: getRatingColor(performance.overall_rating) }]}>
            {performance.overall_rating} ({getRatingLabel(performance.overall_rating)})
          </Text>
        </View>
      </View>

      <View style={{ height: 20 }} />
    </ScrollView>
  );
}

// ========== Development Plan Tab (Placeholder) ==========
function DevelopmentPlanTab({ refreshing, onRefresh }) {
  return (
    <ScrollView
      style={styles.tabContent}
      showsVerticalScrollIndicator={false}
      nestedScrollEnabled={true}
      contentContainerStyle={styles.placeholderScrollContent}
    >
      <View style={styles.placeholderContainer}>
        <MaterialIcons name="trending-up" size={64} color={colors.lightGray} />
        <Text style={styles.placeholderTitle}>Individual Development Plan</Text>
        <Text style={styles.placeholderSubtitle}>Coming soon...</Text>
      </View>
    </ScrollView>
  );
}

// ========== MCAT Tab (Placeholder) ==========
function MCATTab({ refreshing, onRefresh }) {
  return (
    <ScrollView
      style={styles.tabContent}
      showsVerticalScrollIndicator={false}
      nestedScrollEnabled={true}
      contentContainerStyle={styles.placeholderScrollContent}
    >
      <View style={styles.placeholderContainer}>
        <MaterialIcons name="assessment" size={64} color={colors.lightGray} />
        <Text style={styles.placeholderTitle}>Megawide Competency Assessment Tool</Text>
        <Text style={styles.placeholderSubtitle}>Coming soon...</Text>
      </View>
    </ScrollView>
  );
}
// ========== Main Component ==========
export default function MyProfile({ navigation }) {
  const { user, email: authEmail } = useAuth();

  const emailForFetch =
    authEmail ||
    user?.email ||
    user?.work_email ||
    user?.email_address ||
    DEFAULT_PROFILE_EMAIL;

  const normalizeProfile = useMemo(() => {
    return (raw) => {
      const src = raw && typeof raw === 'object' ? raw : {};
      const aboutRaw = (src.about && typeof src.about === 'object') ? src.about : src;
      const firstName = aboutRaw.firstname || aboutRaw.first_name || src.firstname || src.first_name || '';
      const lastName = aboutRaw.lastname || aboutRaw.last_name || src.lastname || src.last_name || '';
      const fullNameFromParts = `${firstName} ${lastName}`.trim();
      const fullName =
        src.name ||
        src.full_name ||
        src.fullName ||
        aboutRaw.full_name ||
        aboutRaw.fullName ||
        fullNameFromParts ||
        '';

      const position =
        src.position ||
        src.position_title ||
        src.job_title ||
        aboutRaw.position ||
        aboutRaw.position_title ||
        '';
      const department = src.department || src.department_name || aboutRaw.department || '';

      const rawImagePath =
        src.image ||
        src.profile_picture ||
        src.profilePicture ||
        src.avatarUrl ||
        aboutRaw.image ||
        aboutRaw.profile_picture ||
        aboutRaw.profilePicture ||
        null;

      const baseUrl = String(API_URL || '').replace(/\/+$/, '');
      const profilePicture = (() => {
        if (!rawImagePath || typeof rawImagePath !== 'string') return null;
        const img = rawImagePath.trim();
        if (!img) return null;
        if (/^https?:\/\//i.test(img)) return img;
        return `${baseUrl}/storage/${img.replace(/^\/+/, '')}`;
      })();

      const mappedAbout = {
        firstname: src.firstname ?? aboutRaw.firstname,
        lastname: src.lastname ?? aboutRaw.lastname,
        nickname: src.nickname ?? aboutRaw.nickname,
        email_address: src.email ?? aboutRaw.email_address ?? aboutRaw.email ?? aboutRaw.work_email,
        employee_id: src.emp_no ?? aboutRaw.employee_id,
        company: src.company ?? aboutRaw.company,
      };

      const srcPerformance = (src.performance && typeof src.performance === 'object') ? src.performance : {};
      const srcJobProfile = (src.job_profile && typeof src.job_profile === 'object') ? src.job_profile : {};

      return {
        ...src,
        profile_picture: profilePicture,
        full_name: fullName,
        position,
        department,
        about: { ...(src.about || aboutRaw || {}), ...mappedAbout },
        job_profile: {
          ...srcJobProfile,
          qualifications: Array.isArray(srcJobProfile.qualifications) ? srcJobProfile.qualifications : [],
          competencies: Array.isArray(srcJobProfile.competencies) ? srcJobProfile.competencies : [],
          duties_and_responsibilities: Array.isArray(srcJobProfile.duties_and_responsibilities)
            ? srcJobProfile.duties_and_responsibilities
            : [],
          kpis: Array.isArray(srcJobProfile.kpis) ? srcJobProfile.kpis : [],
          levels_of_authority: Array.isArray(srcJobProfile.levels_of_authority)
            ? srcJobProfile.levels_of_authority
            : [],
        },
        performance: {
          ...srcPerformance,
          performance_areas: Array.isArray(srcPerformance.performance_areas)
            ? srcPerformance.performance_areas
            : [],
        },
        team_members: Array.isArray(src.team_members) ? src.team_members : [],
        indirect_reports: Array.isArray(src.indirect_reports) ? src.indirect_reports : [],
      };
    };
  }, []);

  const emptyProfile = useMemo(() => {
    return {
      ...mockProfile,
      full_name: '',
      position: '',
      department: '',
      profile_picture: null,
      about: {},
      job_profile: {},
      performance: {},
      team_members: [],
      indirect_reports: [],
    };
  }, []);

  const {
    profile,
    refreshing,
    reload,
  } = useUserProfile({
    email: emailForFetch,
    initialProfile: emptyProfile,
    normalizeProfile,
    forceNetworkOnMount: true,
  });

  const {
    employees,
    refreshing: employeesRefreshing,
    reload: reloadEmployees,
  } = useOrganizationEmployees({ forceNetworkOnMount: true });

  const onRefreshAll = useCallback(async () => {
    await Promise.allSettled([
      reload(),
      reloadEmployees(),
    ]);
  }, [reload, reloadEmployees]);

  const normalizedEmployees = useMemo(() => {
    const baseUrl = String(API_URL || '').replace(/\/+$/, '');
    const list = Array.isArray(employees) ? employees : [];

    const mapped = list
      .map((item, index) => {
        const stableId = item?.id ?? item?._id ?? item?.emp_no ?? item?.email ?? `${item?.name || item?.full_name || 'emp'}:${index}`;
        const name = item?.full_name || item?.fullName || item?.name || [item?.firstname, item?.lastname].filter(Boolean).join(' ');
        const position = item?.position || item?.title || item?.job_title || item?.designation || '';
        const department = item?.department || item?.department_name || '';
        const email = item?.email || item?.work_email || item?.email_address || '';
        const empNo = item?.emp_no || item?.employee_id || '';
        const rawImagePath = item?.image || item?.profile_picture || item?.avatarUrl || null;
        const imageUrl = (() => {
          if (!rawImagePath || typeof rawImagePath !== 'string') return null;
          const img = rawImagePath.trim();
          if (!img) return null;
          if (/^https?:\/\//i.test(img)) return img;
          return `${baseUrl}/storage/${img.replace(/^\/+/, '')}`;
        })();

        return {
          id: stableId,
          name: String(name || '').trim(),
          position: String(position || '').trim(),
          department: String(department || '').trim(),
          email: String(email || '').trim(),
          empNo: String(empNo || '').trim(),
          imageUrl,
          _raw: item,
        };
      })
      .filter((item) => {
        if (!item.name) return false;
        if (item.empNo === '0' && !item.position) return false;
        if (String(item.email).toLowerCase() === 'n/a') return false;
        return true;
      });

    return mapped;
  }, [employees]);

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      nestedScrollEnabled={true}
      contentContainerStyle={{ flexGrow: 1 }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing || employeesRefreshing}
          onRefresh={onRefreshAll}
          tintColor={colors.primary}
        />
      }
    >
      <View style={styles.scrollContainer}>
        <ProfileHeader profile={profile || emptyProfile} />

        <View style={styles.tabContainer}>
          <Tab.Navigator
            tabBar={(props) => <ProfilePillTabBar {...props} />}
            screenOptions={{ swipeEnabled: true, lazy: true, lazyPreloadDistance: 0 }}
          >
            <Tab.Screen name="Direct Reporting">
              {() => <DirectReportingTab profile={profile || emptyProfile} />}
            </Tab.Screen>

            <Tab.Screen name="All Employees">
              {() => <AllEmployeesTab employees={normalizedEmployees} />}
            </Tab.Screen>

            <Tab.Screen name="About">
              {() => <AboutTab profile={profile || emptyProfile} />}
            </Tab.Screen>

            <Tab.Screen name="Job Profile">
              {() => <JobProfileTab profile={profile || emptyProfile} />}
            </Tab.Screen>

            <Tab.Screen name="Performance Management">
              {() => <PerformanceTab profile={profile || emptyProfile} />}
            </Tab.Screen>

            <Tab.Screen name="Development Plan" component={DevelopmentPlanTab} />
            <Tab.Screen name="MCAT" component={MCATTab} />
          </Tab.Navigator>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  scrollContainer: {
    flex: 1,
  },

  // Profile Header Styles
  profileHeaderWrap: { marginTop: 12, marginBottom: 12 },
  profileHeaderCard: {
    height: 360,
    borderRadius: 34,
    overflow: 'hidden',
    justifyContent: 'space-between',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 14 },
        shadowOpacity: 0.18,
        shadowRadius: 22,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  profileHeaderImage: { borderRadius: 34 },
  profileHeaderTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 14,
  },
  profileHeaderInitialWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileHeaderInitialText: { color: '#fff', fontWeight: '800', fontSize: 14 },
  profileHeaderActions: { flexDirection: 'row', gap: 10 },
  headerActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(0,0,0,0.32)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  headerActionText: { color: '#fff', fontWeight: '700', fontSize: 12 },

  profileHeaderBottomShade: { paddingTop: 88 },
  profileHeaderBottomContent: { paddingHorizontal: 18, paddingBottom: 16 },
  profileHeaderName: { color: '#fff', fontSize: 24, fontWeight: '800', lineHeight: 28 },
  profileHeaderRole: { color: 'rgba(255,255,255,0.92)', marginTop: 6, fontSize: 14, fontWeight: '600' },
  profileHeaderDept: { color: 'rgba(255,255,255,0.72)', marginTop: 2, fontSize: 12, fontWeight: '500' },

  profileHeaderMetaRow: { flexDirection: 'row', gap: 12, marginTop: 14, flexWrap: 'wrap' },
  profileHeaderMetaItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  profileHeaderMetaText: { color: 'rgba(255,255,255,0.9)', fontSize: 11, maxWidth: 140 },

  profileHeaderIdPill: {
    alignSelf: 'flex-start',
    marginTop: 14,
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: 12,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileHeaderIdText: { color: '#111827', fontWeight: '800', fontSize: 11 },

  // Team Section Styles
  teamSection: {
    backgroundColor: '#fff',
    marginBottom: 12,
    borderRadius: 12,
    padding: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  teamSubsection: {
    marginBottom: 12,
  },
  teamHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  teamHeaderTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.black,
  },
  teamMembersList: {
    marginTop: 8,
  },
  teamMemberCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    marginBottom: 8,
  },
  teamMemberAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  teamMemberAvatarText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  teamMemberInfo: {
    flex: 1,
  },
  teamMemberName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.black,
  },
  teamMemberPosition: {
    fontSize: 12,
    color: colors.darkGray,
  },

  // Tab Container
  tabContainer: {
    flex: 1,
    minHeight: 600,
    backgroundColor: '#fff',
    marginBottom: 50,
    borderRadius: 12,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  tabContent: {
    padding: 16,
  },

  pillBarWrap: {
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eef2f7',
  },
  pillBarContent: {
    gap: 10,
  },
  pillTab: {
    width: 160,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillTabActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  pillTabText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.darkGray,
    textAlign: 'center',
    lineHeight: 16,
  },
  pillTabTextActive: {
    color: '#fff',
  },

  allEmployeesHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  allEmployeesListContent: {
    padding: 16,
    paddingBottom: 18,
  },
  placeholderScrollContent: {
    flexGrow: 1,
  },
  allEmployeesTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.black,
  },
  allEmployeesCount: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.darkGray,
  },
  allEmployeesMeta: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  emptyStateText: {
    fontSize: 13,
    color: colors.darkGray,
  },

  // Collapsible Card Styles
  collapsibleCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    overflow: 'hidden',
  },
  collapsibleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f9fafb',
  },
  collapsibleHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  collapsibleTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.black,
  },
  collapsibleContent: {
    padding: 16,
  },

  // Info Field Styles
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  infoField: {
    width: '50%',
    paddingHorizontal: 6,
    marginBottom: 12,
  },
  infoFieldFullWidth: {
    width: '100%',
    paddingHorizontal: 6,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.darkGray,
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 14,
    color: colors.black,
  },
  subsectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.black,
    marginTop: 16,
    marginBottom: 12,
  },

  // Tag Styles
  tagContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    backgroundColor: '#e0f2fe',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  tagText: {
    fontSize: 14,
    color: '#0369a1',
    fontWeight: '500',
  },

  // List Card Styles
  listCard: {
    backgroundColor: '#f9fafb',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    borderLeftWidth: 3,
    borderLeftColor: colors.primary,
  },

  // Empty State
  emptyState: {
    fontSize: 14,
    color: colors.darkGray,
    fontStyle: 'italic',
    textAlign: 'center',
    paddingVertical: 12,
  },

  // Proficiency Styles
  proficiencyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  proficiencyName: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.black,
    flex: 1,
  },
  proficiencyBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  proficiencyLevel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  proficiencyExpert: {
    backgroundColor: '#10b981',
  },
  proficiencyAdvanced: {
    backgroundColor: '#3b82f6',
  },
  proficiencyIntermediate: {
    backgroundColor: '#f59e0b',
  },
  proficiencyBeginner: {
    backgroundColor: '#6b7280',
  },
  proficiencyFluent: {
    backgroundColor: '#10b981',
  },
  proficiencyNative: {
    backgroundColor: '#059669',
  },

  // Job Profile Styles
  jobProfileHeader: {
    backgroundColor: colors.primary,
    padding: 20,
    borderRadius: 8,
    marginBottom: 16,
  },
  jobProfileTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 8,
  },
  jobProfileMeta: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
    marginBottom: 4,
  },
  jobPurposeSection: {
    backgroundColor: '#f9fafb',
    padding: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
    marginBottom: 16,
  },
  jobPurposeTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.black,
    marginBottom: 8,
  },
  jobPurposeText: {
    fontSize: 14,
    color: colors.darkGray,
    lineHeight: 20,
  },

  // KRA Styles
  krasSection: {
    marginBottom: 16,
  },
  krasSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  krasSectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.black,
  },
  expandAllButton: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  aboutActionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  aboutExpandAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOpacity: 0.12,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 2 },
      },
      android: {
        elevation: 2,
      },
    }),
  },
  aboutExpandAllButtonExpand: {
    backgroundColor: colors.primary,
  },
  aboutExpandAllButtonCollapse: {
    backgroundColor: '#6B7280',
  },
  aboutExpandAllButtonIcon: {
    marginRight: 6,
  },
  aboutExpandAllButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  kraCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    overflow: 'hidden',
  },
  kraHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f9fafb',
  },
  kraHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  kraNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  employeeAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    overflow: 'hidden',
  },
  employeeAvatarImage: {
    width: 40,
    height: 40,
    resizeMode: 'cover',
  },
  kraNumberText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  kraTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.black,
    flex: 1,
  },
  kraContent: {
    padding: 16,
  },
  kraLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.black,
    marginTop: 12,
    marginBottom: 6,
  },
  kraText: {
    fontSize: 14,
    color: colors.darkGray,
    lineHeight: 20,
  },
  kraListItem: {
    fontSize: 14,
    color: colors.darkGray,
    marginBottom: 4,
    paddingLeft: 8,
  },

  // Bullet Item
  bulletItem: {
    fontSize: 14,
    color: colors.darkGray,
    marginBottom: 6,
    paddingLeft: 4,
  },

  // Performance Tab Styles
  overallRatingCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  overallRatingLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.darkGray,
    marginBottom: 12,
  },
  overallRatingContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  overallRatingNumber: {
    fontSize: 48,
    fontWeight: '700',
  },
  overallRatingDescription: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.black,
    marginBottom: 4,
  },
  overallRatingPeriod: {
    fontSize: 14,
    color: colors.darkGray,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.black,
    marginBottom: 12,
  },

  performanceAreaCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    overflow: 'hidden',
  },
  performanceAreaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f9fafb',
  },
  performanceAreaHeaderLeft: {
    flex: 1,
  },
  performanceAreaTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.black,
    marginBottom: 4,
  },
  performanceAreaWeight: {
    fontSize: 14,
    color: colors.darkGray,
  },
  performanceAreaSummary: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  ratingItem: {
    alignItems: 'center',
  },
  ratingLabel: {
    fontSize: 12,
    color: colors.darkGray,
    marginBottom: 6,
  },
  ratingBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    minWidth: 50,
    alignItems: 'center',
  },
  ratingValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },

  performanceObjectives: {
    padding: 16,
    backgroundColor: '#f9fafb',
  },
  objectivesTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.black,
    marginBottom: 12,
  },
  objectiveCard: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderLeftWidth: 3,
    borderLeftColor: colors.primary,
  },
  objectiveDescription: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.black,
    marginBottom: 6,
  },
  objectiveWeight: {
    fontSize: 12,
    color: colors.darkGray,
    marginBottom: 8,
  },
  objectiveRatings: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  objectiveRatingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  objectiveRatingLabel: {
    fontSize: 12,
    color: colors.darkGray,
  },
  objectiveRatingValue: {
    fontSize: 14,
    fontWeight: '600',
  },

  performanceSummary: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.black,
    marginBottom: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  summaryLabel: {
    fontSize: 14,
    color: colors.darkGray,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.black,
  },

  // Placeholder Styles
  placeholderContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  placeholderTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.black,
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  placeholderSubtitle: {
    fontSize: 16,
    color: colors.darkGray,
    textAlign: 'center',
  },
});
