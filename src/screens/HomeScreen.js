import React, { useCallback, useMemo, useState } from 'react';
import {
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    Image,
    ImageBackground,
    useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import colors from '../theme';
import HomeHeader from '../components/HomeHeader';
import { useAuth } from '../contexts/AuthContext';
import { useRefresh } from '../contexts/RefreshContext';
import api from '../services/api';
import { API_URL } from '../config';
import { useUserProfile } from './human-resources/profile/useUserProfile';

const PAGE_PADDING = 16;
const CARD_RADIUS = colors.radius ?? 28;
const ARTICLE_CATEGORIES = [
    { key: 'latest', label: 'Latest' },
    { key: 'corporate', label: 'Corporate' },
    { key: 'construction', label: 'Construction' },
    { key: 'ph1', label: 'PH1' },
    { key: 'pitx', label: 'PITX' },
    { key: 'carbon', label: 'Carbon' },
    { key: 'pcs', label: 'PCS' },
];

const FAVOURITES = [
    {
        key: 'megamart',
        title: 'MegaMart',
        subtitle: 'Lorem Ipsum is simply dummy text of the printing and typesetting industry.',
        image: require('../../assets/images/bg-icon.jpg'),
    },
    {
        key: 'human-edge',
        title: 'Human Edge',
        subtitle: 'Lorem Ipsum is simply dummy text of the printing and typesetting industry.',
        image: require('../../assets/images/bg-image.png'),
    },
    {
        key: 'megawide-uni',
        title: 'Megawide University',
        subtitle: 'Lorem Ipsum is simply dummy text of the printing and typesetting industry.',
        image: require('../../assets/images/welcome-image.jpg'),
    },
    {
        key: 'adventus',
        title: 'Adventus',
        subtitle: 'Lorem Ipsum is simply dummy text of the printing and typesetting industry.',
        image: require('../../assets/images/bg-icon.jpg'),
    },
    {
        key: 'cris',
        title: 'Check Request and Inquiry System',
        subtitle: 'Lorem Ipsum is simply dummy text of the printing and typesetting industry.',
        image: require('../../assets/images/bg-image.png'),
    },
    {
        key: 'referral',
        title: 'Employee Referral Form',
        subtitle: 'Lorem Ipsum is simply dummy text of the printing and typesetting industry.',
        image: require('../../assets/images/welcome-image.jpg'),
    },
];

function resolveImageUrl(rawUrl) {
    if (!rawUrl) return null;

    try {
        const api = new URL(API_URL);
        const u = new URL(rawUrl, API_URL);

        if (u.hostname === 'localhost' || u.hostname === '127.0.0.1') {
            u.hostname = api.hostname;
            u.port = api.port;
            u.protocol = api.protocol;
        }

        return u.toString();
    } catch (e) {
        return rawUrl;
    }
}

function formatEmployeeId(value) {
    const raw = String(value || '').trim();
    if (!raw) return '—';

    const stripped = raw.replace(/^ID\s*#?/i, '');
    if (/^\d+$/.test(stripped)) {
        return stripped.padStart(7, '0');
    }

    return stripped;
}

function buildProfileImageSource(imageUrl) {
    if (!imageUrl) {
        return require('../../assets/images/welcome-image.jpg');
    }

    return { uri: imageUrl };
}

function buildArticleImageSource(imageUrl) {
    if (!imageUrl) {
        return require('../../assets/images/bg-icon.jpg');
    }

    return { uri: imageUrl };
}

function buildProfileLocation(profile) {
    const about = profile?.about || {};
    return [about.current_address_city, about.current_address_region]
        .filter(Boolean)
        .join(', ') || 'San Juan City, Metro Manila';
}

function normalizeProfile(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    const aboutRaw = src.about && typeof src.about === 'object' ? src.about : src;

    const firstName = aboutRaw.firstname || aboutRaw.first_name || src.firstname || src.first_name || '';
    const lastName = aboutRaw.lastname || aboutRaw.last_name || src.lastname || src.last_name || '';
    const fullNameFromParts = [firstName, lastName].filter(Boolean).join(' ').trim();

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

    return {
        ...src,
        profile_picture: profilePicture,
        full_name: fullName,
        position,
        department,
        about: { ...(src.about || aboutRaw || {}), ...mappedAbout },
    };
}

function HeroCard({ profile, height, onPress }) {
    const employeeId = profile?.about?.employee_id || profile?.employee_id || '';
    const email = profile?.about?.email_address || profile?.about?.email || profile?.email || '';
    const phone = profile?.about?.phone_number || profile?.phone_number || '';
    const name = profile?.full_name || profile?.about?.email_address || 'Signed in user';
    const position = profile?.position || '';
    const department = profile?.department || '';
    const location = buildProfileLocation(profile);

    return (
        <TouchableOpacity activeOpacity={0.92} onPress={onPress} style={styles.heroCardShell}>
            <ImageBackground
                source={buildProfileImageSource(profile?.profile_picture)}
                style={[styles.heroCard, { height }]}
                imageStyle={styles.heroCardImage}
            >
                <LinearGradient
                    colors={['rgba(0,0,0,0.04)', 'rgba(0,0,0,0.08)', 'rgba(0,0,0,0.78)']}
                    locations={[0, 0.4, 1]}
                    start={{ x: 0.5, y: 0 }}
                    end={{ x: 0.5, y: 1 }}
                    style={styles.heroOverlay}
                >
                    <View style={styles.heroIdPill}>
                        <Text style={styles.heroIdText}>ID #{formatEmployeeId(employeeId)}</Text>
                    </View>

                    <View style={styles.heroCopy}>
                        <Text style={styles.heroName} numberOfLines={2}>
                            {name}
                        </Text>
                        <Text style={styles.heroRole} numberOfLines={1}>
                            {position}
                        </Text>
                        <Text style={styles.heroDepartment} numberOfLines={1}>
                            {department}
                        </Text>

                        <View style={styles.heroMetaRow}>
                            <View style={styles.heroMetaItem}>
                                <MaterialCommunityIcons name="phone" size={15} color="#fff" />
                                <Text style={styles.heroMetaText} numberOfLines={1}>
                                    {phone || '—'}
                                </Text>
                            </View>
                            <View style={styles.heroMetaItem}>
                                <MaterialCommunityIcons name="email" size={15} color="#fff" />
                                <Text style={styles.heroMetaText} numberOfLines={1}>
                                    {email || '—'}
                                </Text>
                            </View>
                            <View style={styles.heroMetaItem}>
                                <MaterialCommunityIcons name="map-marker" size={15} color="#fff" />
                                <Text style={styles.heroMetaText} numberOfLines={2}>
                                    {location}
                                </Text>
                            </View>
                        </View>
                    </View>
                </LinearGradient>
            </ImageBackground>
        </TouchableOpacity>
    );
}

function SearchPrompt() {
    return (
        <TouchableOpacity style={styles.promptShell} activeOpacity={0.9} onPress={() => {}}>
            <MaterialCommunityIcons name="magnify" size={18} color="rgba(0,0,0,0.42)" />
            <Text style={styles.promptText}>What’s on your mind, KaMegawide?</Text>
        </TouchableOpacity>
    );
}

function FeatureBanner({ banner, width }) {
    const title = banner?.title || 'Let’s Engineer';
    const subtitle = banner?.description || 'A First-World Philippines';
    const imageSource = banner?.image_url ? { uri: banner.image_url } : require('../../assets/images/bg-icon.jpg');
    const sectionHeight = Math.max(580, Math.round(width * 1.45));

    return (
        <View style={styles.featureSection}>
            <TouchableOpacity style={styles.featureHeroShell} activeOpacity={0.94} onPress={() => {}}>
                <ImageBackground source={imageSource} style={[styles.featureHero, { height: sectionHeight }]} imageStyle={styles.featureHeroImage}>
                    <LinearGradient
                        colors={['rgba(255,255,255,1)', 'rgba(255,255,255,0.98)', 'rgba(255,255,255,0.88)', 'rgba(255,255,255,0.58)', 'rgba(255,255,255,0.18)', 'rgba(255,255,255,0.0)']}
                        locations={[0, 0.08, 0.18, 0.34, 0.56, 1]}
                        start={{ x: 0.5, y: 0 }}
                        end={{ x: 0.5, y: 0.68 }}
                        style={styles.featureFadeTop}
                    />
                    <LinearGradient
                        colors={['rgba(255,255,255,0.0)', 'rgba(255,255,255,0.04)', 'rgba(255,255,255,0.16)', 'rgba(255,255,255,0.52)', 'rgba(255,255,255,0.9)', 'rgba(255,255,255,1)']}
                        locations={[0, 0.22, 0.44, 0.68, 0.88, 1]}
                        start={{ x: 0.5, y: 0.42 }}
                        end={{ x: 0.5, y: 1 }}
                        style={styles.featureFadeBottom}
                    />

                    <View style={styles.featureCopyWrap}>
                        <Text style={styles.featureTitle}>{title}</Text>
                        <Text style={styles.featureSubtitle}>{subtitle}</Text>
                    </View>
                </ImageBackground>
            </TouchableOpacity>
        </View>
    );
}

function StoryCard({ article }) {
    const imageSource = article?.image_url ? { uri: article.image_url } : require('../../assets/images/welcome-image.jpg');
    const excerpt = article?.body || 'A closer look at the latest stories from across Megawide.';

    return (
        <View style={styles.storySection}>
            <View style={styles.storyHeaderRow}>
                <Text style={styles.storyHeader}>
                    A Peek into the <Text style={styles.storyHeaderAccent}>MegaVerse</Text>
                </Text>
                <TouchableOpacity activeOpacity={0.7} onPress={() => {}}>
                    <MaterialCommunityIcons name="chevron-right" size={24} color={colors.black} />
                </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.storyCardShell} activeOpacity={0.94} onPress={() => {}}>
                <ImageBackground source={imageSource} style={styles.storyCard} imageStyle={styles.storyCardImage}>
                    <LinearGradient
                        colors={['rgba(255,255,255,0.0)', 'rgba(255,255,255,0.12)', 'rgba(255,255,255,0.72)']}
                        locations={[0, 0.58, 1]}
                        start={{ x: 0.5, y: 0 }}
                        end={{ x: 0.5, y: 1 }}
                        style={styles.storyCardFade}
                    />

                    <View style={styles.storyPlayButton}>
                        <MaterialCommunityIcons name="play" size={28} color={colors.black} style={{ marginLeft: 3 }} />
                    </View>

                    <View style={styles.storyCaptionCard}>
                        <Text style={styles.storyEyebrow}>NEWSLETTER OUT NOW!</Text>
                        <Text style={styles.storyTitle} numberOfLines={2}>
                            {article?.title || 'A tour with our Precast Facility'}
                        </Text>
                        <Text style={styles.storyExcerpt} numberOfLines={3}>
                            {excerpt}
                        </Text>
                    </View>
                </ImageBackground>
            </TouchableOpacity>
        </View>
    );
}

function VisionMissionSection({ width }) {
    const imageSource = require('../../assets/images/welcome-image.jpg');
    const sectionHeight = Math.max(700, Math.round(width * 1.7));

    return (
        <View style={styles.visionSection}>
            <TouchableOpacity style={styles.visionHeroShell} activeOpacity={0.94} onPress={() => {}}>
                <ImageBackground source={imageSource} style={[styles.visionHero, { height: sectionHeight }]} imageStyle={styles.visionHeroImage}>
                    <LinearGradient
                        colors={['rgba(255,255,255,1)', 'rgba(255,255,255,0.99)', 'rgba(255,255,255,0.95)', 'rgba(255,255,255,0.86)', 'rgba(255,255,255,0.7)', 'rgba(255,255,255,0.4)', 'rgba(255,255,255,0.1)', 'rgba(255,255,255,0.0)']}
                        locations={[0, 0.05, 0.1, 0.18, 0.3, 0.48, 0.72, 1]}
                        start={{ x: 0.5, y: 0 }}
                        end={{ x: 0.5, y: 0.92 }}
                        style={styles.visionFadeTop}
                    />
                    <View style={styles.visionBottomFadeWrap} pointerEvents="none">
                        <LinearGradient
                            colors={['rgba(255,255,255,0.0)', 'rgba(255,255,255,0.12)', 'rgba(255,255,255,0.34)', 'rgba(255,255,255,0.72)', 'rgba(255,255,255,1)']}
                            locations={[0, 0.22, 0.48, 0.78, 1]}
                            start={{ x: 0.5, y: 0 }}
                            end={{ x: 0.5, y: 1 }}
                            style={styles.visionBottomFadeFill}
                        />
                    </View>

                    <View style={styles.visionContentTop}>
                        <Text style={styles.visionTitle}>Our Vision</Text>
                        <Text style={styles.visionText}>We will be a First-World Philippines.</Text>
                    </View>

                    <View style={styles.visionContentBottom}>
                        <Text style={styles.visionTitle}>Our Mission</Text>
                        <Text style={styles.visionText}>
                            We will be at the forefront of building a First-World Philippines through engineering excellence and innovation.
                        </Text>
                    </View>
                </ImageBackground>
            </TouchableOpacity>
        </View>
    );
}

function CategorySection({ selectedCategory, onSelectCategory, articles, loading, width }) {
    const cardWidth = Math.min(326, Math.round(width * 0.72));
    const cardImageHeight = 185;

    return (
        <View style={styles.categorySection}>
            <View style={styles.categoryHeaderRow}>
                <View style={styles.categoryHeaderTextWrap}>
                    <Text style={styles.categorySectionTitle}>
                        <Text style={styles.categorySectionTitleAccent}>MegaMedia</Text>
                        <Text style={styles.categorySectionTitleNormal}> Exchange</Text>
                    </Text>
                </View>

                <TouchableOpacity activeOpacity={0.7} onPress={() => {}}>
                    <MaterialCommunityIcons name="chevron-right" size={24} color={colors.black} />
                </TouchableOpacity>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryTabsRow}>
                {ARTICLE_CATEGORIES.map((category) => {
                    const isActive = selectedCategory === category.key;

                    return (
                        <TouchableOpacity
                            key={category.key}
                            style={[styles.categoryTab, isActive ? styles.categoryTabActive : styles.categoryTabInactive]}
                            activeOpacity={0.88}
                            onPress={() => onSelectCategory(category.key)}
                        >
                            <Text style={[styles.categoryTabText, isActive ? styles.categoryTabTextActive : styles.categoryTabTextInactive]}>
                                {category.label}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>

            {loading && <Text style={styles.categoryStateText}>Loading stories...</Text>}

            {!loading && Array.isArray(articles) && articles.length > 0 && (
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    snapToInterval={cardWidth + 18}
                    decelerationRate="fast"
                    contentContainerStyle={styles.categoryCardsRow}
                >
                    {articles.map((article, index) => (
                        <TouchableOpacity
                            key={article.id || `${selectedCategory}-${index}`}
                            style={[styles.categoryCard, { width: cardWidth }]}
                            activeOpacity={0.92}
                            onPress={() => {}}
                        >
                            <ImageBackground
                                source={buildArticleImageSource(article.image_url)}
                                style={[styles.categoryCardImage, { height: cardImageHeight }]}
                                imageStyle={styles.categoryCardImageStyle}
                            />

                            <View style={styles.categoryCardBody}>
                                <Text style={styles.categoryCardTitle} numberOfLines={2}>
                                    {article.title || 'Article 1: Sample News'}
                                </Text>
                                <Text style={styles.categoryCardExcerpt} numberOfLines={3}>
                                    {article.body || 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.'}
                                </Text>

                                <View style={styles.categoryCardFooter}>
                                    <Text style={styles.categoryCardLink}>Read more</Text>
                                    <MaterialCommunityIcons name="chevron-right" size={20} color={colors.black} />
                                </View>
                            </View>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            )}

            {!loading && (!articles || articles.length === 0) && (
                <Text style={styles.categoryStateText}>No articles available in this category yet.</Text>
            )}

            <TouchableOpacity style={styles.categoryActionButton} activeOpacity={0.9} onPress={() => {}}>
                <Text style={styles.categoryActionButtonText}>Visit Media Center</Text>
                <MaterialCommunityIcons name="chevron-right" size={22} color={colors.white} />
            </TouchableOpacity>
        </View>
    );
}

function FavouriteCard({ item }) {
    return (
        <TouchableOpacity style={styles.favouriteCard} activeOpacity={0.92} onPress={() => {}}>
            <View style={styles.favouriteLogoBox}>
                <ImageBackground source={item.image} style={styles.favouriteLogo} imageStyle={styles.favouriteLogoImage} />
            </View>

            <View style={styles.favouriteInfo}>
                <Text style={styles.favouriteTitle} numberOfLines={1}>
                    {item.title}
                </Text>
                <Text style={styles.favouriteSubtitle} numberOfLines={2}>
                    {item.subtitle}
                </Text>
            </View>

            <MaterialCommunityIcons name="chevron-right" size={22} color="rgba(0,0,0,0.45)" />
        </TouchableOpacity>
    );
}

function KaMegawideFavouritesSection({ width }) {
    const pageWidth = Math.max(0, width - PAGE_PADDING * 2);
    const pages = [];

    for (let index = 0; index < FAVOURITES.length; index += 3) {
        pages.push(FAVOURITES.slice(index, index + 3));
    }

    return (
        <View style={styles.favouritesSection}>
            <TouchableOpacity style={styles.favouritesHeaderLink} activeOpacity={0.8} onPress={() => {}}>
                <Text style={styles.favouritesTitle}>
                    <Text style={styles.favouritesTitleBase}>KaMegawide </Text>
                    <Text style={styles.favouritesTitleAccent}>Favourites</Text>
                </Text>
                <MaterialCommunityIcons name="chevron-right" size={22} color="rgba(0,0,0,0.7)" />
            </TouchableOpacity>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} pagingEnabled snapToInterval={pageWidth} decelerationRate="fast">
                {pages.map((pageItems, pageIndex) => (
                    <View key={`favourites-page-${pageIndex}`} style={[styles.favouritesPage, { width: pageWidth }]}>
                        {pageItems.map((item) => (
                            <View key={item.key} style={styles.favouriteItemWrap}>
                                <FavouriteCard item={item} />
                            </View>
                        ))}
                    </View>
                ))}
            </ScrollView>
        </View>
    );
}

function MegaSnapsSection() {
    const imageSource = require('../../assets/images/welcome-image.jpg');

    return (
        <View style={styles.megaSnapsSection}>
            <View style={styles.megaSnapsHeaderRow}>
                <Text style={styles.megaSnapsTitle}>
                    <Text style={styles.megaSnapsTitleAccent}>MegaSnaps</Text>
                    <Text style={styles.megaSnapsTitleBase}> of the Week</Text>
                </Text>
            </View>

            <TouchableOpacity style={styles.megaSnapsCard} activeOpacity={0.92} onPress={() => {}}>
                <ImageBackground source={imageSource} style={styles.megaSnapsImage} imageStyle={styles.megaSnapsImageStyle} />
            </TouchableOpacity>
        </View>
    );
}

function GlobalFooter() {
    return (
        <View style={styles.globalFooter}>
            <View style={styles.globalFooterInner}>
                <View style={styles.globalFooterBrandBlock}>
                    <Image
                        source={require('../../assets/images/Meganet White BG.png')}
                        style={styles.globalFooterBrandLogo}
                        resizeMode="contain"
                    />
                    <Text style={styles.globalFooterCopyright}>© All Rights Reserved - 2025</Text>
                </View>

                <View style={styles.globalFooterSocialBlock}>
                    <Text style={styles.globalFooterHeading}>Follow us:</Text>
                    <View style={styles.globalFooterSocials}>
                        <TouchableOpacity activeOpacity={0.8} onPress={() => {}} style={styles.globalFooterIconButton}>
                            <MaterialCommunityIcons name="facebook" size={18} color={colors.white} />
                        </TouchableOpacity>
                        <TouchableOpacity activeOpacity={0.8} onPress={() => {}} style={styles.globalFooterIconButton}>
                            <MaterialCommunityIcons name="instagram" size={18} color={colors.white} />
                        </TouchableOpacity>
                        <TouchableOpacity activeOpacity={0.8} onPress={() => {}} style={styles.globalFooterIconButton}>
                            <MaterialCommunityIcons name="linkedin" size={18} color={colors.white} />
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </View>
    );
}

export default function HomeScreen({ navigation }) {
    const { width: screenWidth, height: screenHeight } = useWindowDimensions();
    const { user, email, token } = useAuth();
    const { isRefreshing, refresh } = useRefresh();
    const heroHeight = Math.max(390, Math.min(540, Math.round(screenWidth * 1.05)));
    const contentSheetMinHeight = Math.max(0, screenHeight - heroHeight + 24);
    const [signedInUser, setSignedInUser] = useState(null);
    const [signedInUserLoading, setSignedInUserLoading] = useState(false);

    const emailForFetch = useMemo(() => {
        return user?.email || user?.work_email || user?.email_address || email || null;
    }, [email, user]);

    const baseProfile = useMemo(() => {
        return normalizeProfile({
            name: user?.name || user?.full_name || emailForFetch || '',
            email: emailForFetch,
            about: {
                email_address: emailForFetch,
                phone_number: user?.phone_number || '',
                current_address_city: user?.current_address_city || '',
                current_address_region: user?.current_address_region || '',
            },
            profile_picture: user?.profile_picture || null,
            position: user?.position || user?.job_title || '',
            department: user?.department || user?.department_name || '',
        });
    }, [emailForFetch, user]);

    const { profile, refreshing: profileRefreshing, reload: reloadProfile } = useUserProfile({
        email: emailForFetch,
        initialProfile: baseProfile,
        normalizeProfile,
        forceNetworkOnMount: true,
    });

    const loadSignedInUser = useCallback(async () => {
        if (!token) {
            setSignedInUser(null);
            return;
        }

        setSignedInUserLoading(true);
        try {
            const response = await api.get('/api/auth/me');
            const current = response?.user ?? response ?? null;
            setSignedInUser(current ? normalizeProfile(current) : null);
        } catch (e) {
            setSignedInUser(null);
        } finally {
            setSignedInUserLoading(false);
        }
    }, [token]);

    const [activeBanner, setActiveBanner] = useState(null);
    const [featuredArticle, setFeaturedArticle] = useState(null);
    const [selectedCategory, setSelectedCategory] = useState('latest');
    const [categoryArticles, setCategoryArticles] = useState([]);
    const [categoryLoading, setCategoryLoading] = useState(false);
    const [contentRefreshing, setContentRefreshing] = useState(false);

    const loadHomeContent = useCallback(async ({ force = false } = {}) => {
        if (force) {
            setContentRefreshing(true);
        }

        try {
            const apiRoot = API_URL.replace(/\/$/, '');
            const [bannerResult, articleResult] = await Promise.allSettled([
                fetch(`${apiRoot}/api/banners`),
                fetch(`${apiRoot}/api/articles?category=latest`),
            ]);

            if (bannerResult.status === 'fulfilled' && bannerResult.value.ok) {
                const bannerPayload = await bannerResult.value.json();
                const banners = Array.isArray(bannerPayload?.data) ? bannerPayload.data : [];
                const firstBanner = banners[0] || null;
                setActiveBanner(
                    firstBanner
                        ? {
                              ...firstBanner,
                              image_url: resolveImageUrl(firstBanner.image_url),
                          }
                        : null
                );
            } else {
                setActiveBanner(null);
            }

            if (articleResult.status === 'fulfilled' && articleResult.value.ok) {
                const articlePayload = await articleResult.value.json();
                const articles = Array.isArray(articlePayload?.data) ? articlePayload.data : [];
                const firstArticle = articles[0] || null;
                setFeaturedArticle(
                    firstArticle
                        ? {
                              ...firstArticle,
                              image_url: resolveImageUrl(firstArticle.image_url),
                          }
                        : null
                );
            } else {
                setFeaturedArticle(null);
            }
        } catch (e) {
            setActiveBanner(null);
            setFeaturedArticle(null);
        } finally {
            setContentRefreshing(false);
        }
    }, []);

    const loadCategoryArticles = useCallback(async (category) => {
        setCategoryLoading(true);

        try {
            const apiRoot = API_URL.replace(/\/$/, '');
            const response = await fetch(`${apiRoot}/api/articles?category=${encodeURIComponent(category)}`);

            if (!response.ok) {
                setCategoryArticles([]);
                return;
            }

            const payload = await response.json();
            const items = Array.isArray(payload?.data) ? payload.data : [];

            setCategoryArticles(
                items.slice(0, 4).map((item) => ({
                    ...item,
                    image_url: resolveImageUrl(item.image_url),
                }))
            );
        } catch (e) {
            setCategoryArticles([]);
        } finally {
            setCategoryLoading(false);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            loadHomeContent();
        }, [loadHomeContent])
    );

    useFocusEffect(
        useCallback(() => {
            loadSignedInUser();
        }, [loadSignedInUser])
    );

    useFocusEffect(
        useCallback(() => {
            loadCategoryArticles(selectedCategory);
        }, [loadCategoryArticles, selectedCategory])
    );

    const onRefresh = useCallback(async () => {
        await Promise.allSettled([
            Promise.resolve(refresh()),
            reloadProfile(),
            loadHomeContent({ force: true }),
            loadCategoryArticles(selectedCategory),
        ]);
    }, [loadCategoryArticles, loadHomeContent, refresh, reloadProfile, selectedCategory]);

    const profileForHero = profile || baseProfile;
    const heroSource = signedInUser || profileForHero;
    const refreshing = isRefreshing || profileRefreshing || contentRefreshing || signedInUserLoading;

    return (
        <View style={styles.container}>
            <HomeHeader
                onMenu={() => {
                    let parent = navigation;
                    while (parent && typeof parent.toggleDrawer !== 'function') {
                        parent = parent.getParent && parent.getParent();
                    }
                    if (parent && typeof parent.toggleDrawer === 'function') parent.toggleDrawer();
                }}
                showGreeting={false}
            />

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.content}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            >
                <HeroCard
                    profile={heroSource}
                    height={heroHeight}
                    onPress={() => navigation.navigate('Profile')}
                />

                <View style={[styles.contentSheet, { minHeight: contentSheetMinHeight }]}>
                    <SearchPrompt />
                    <FeatureBanner banner={activeBanner} width={screenWidth} />
                    <StoryCard article={featuredArticle} />
                    <VisionMissionSection width={screenWidth} />
                    <CategorySection
                        selectedCategory={selectedCategory}
                        onSelectCategory={setSelectedCategory}
                        articles={categoryArticles}
                        loading={categoryLoading}
                        width={screenWidth}
                    />
                    <View style={styles.sectionDivider} />
                    <KaMegawideFavouritesSection width={screenWidth} />
                    <View style={styles.sectionDivider} />
                    <MegaSnapsSection />
                    <GlobalFooter />
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'rgba(255,255,255,0.95)',
    },
    content: {
        flexGrow: 1,
        paddingBottom: 0,
    },
    contentSheet: {
        marginTop: -24,
        backgroundColor: colors.white,
        borderTopLeftRadius: 34,
        borderTopRightRadius: 0,
        borderBottomLeftRadius: 0,
        borderBottomRightRadius: 0,
        paddingHorizontal: PAGE_PADDING,
        paddingTop: 28,
        paddingBottom: 24,
        position: 'relative',
        zIndex: 4,
        shadowColor: '#000',
        shadowOpacity: 0.08,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: -4 },
        elevation: 3,
    },
    heroCardShell: {
        marginTop: 0,
        borderTopLeftRadius: 0,
        borderTopRightRadius: 0,
        borderBottomLeftRadius: 0,
        borderBottomRightRadius: CARD_RADIUS,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOpacity: 0.16,
        shadowRadius: 18,
        shadowOffset: { width: 0, height: 10 },
        elevation: 4,
        backgroundColor: '#d9dde1',
    },
    heroCard: {
        width: '100%',
        height: 420,
        justifyContent: 'flex-end',
        backgroundColor: '#cfd5d8',
    },
    heroCardImage: {
        borderTopLeftRadius: 0,
        borderTopRightRadius: 0,
        borderBottomLeftRadius: 0,
        borderBottomRightRadius: CARD_RADIUS,
        resizeMode: 'cover',
    },
    heroOverlay: {
        flex: 1,
        justifyContent: 'space-between',
        paddingHorizontal: 18,
        paddingTop: 16,
        paddingBottom: 28,
    },
    heroIdPill: {
        alignSelf: 'flex-end',
        backgroundColor: 'rgba(255,255,255,0.96)',
        borderRadius: 16,
        paddingHorizontal: 12,
        paddingVertical: 7,
    },
    heroIdText: {
        color: colors.black,
        fontSize: 11,
        fontWeight: '700',
        letterSpacing: 0.3,
    },
    heroCopy: {
        alignSelf: 'stretch',
        paddingBottom: 6,
    },
    heroName: {
        color: colors.white,
        fontSize: 30,
        lineHeight: 34,
        fontWeight: '800',
        maxWidth: '90%',
    },
    heroRole: {
        marginTop: 4,
        color: 'rgba(255,255,255,0.9)',
        fontSize: 15,
        lineHeight: 18,
        fontWeight: '500',
    },
    heroDepartment: {
        marginTop: 2,
        color: 'rgba(255,255,255,0.8)',
        fontSize: 13,
        lineHeight: 16,
        fontWeight: '500',
    },
    heroMetaRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        marginTop: 18,
        gap: 8,
    },
    heroMetaItem: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 6,
    },
    heroMetaText: {
        flex: 1,
        color: 'rgba(255,255,255,0.92)',
        fontSize: 11,
        lineHeight: 14,
    },
    promptShell: {
        marginTop: -4,
        width: '100%',
        minHeight: 46,
        borderRadius: 24,
        paddingHorizontal: 20,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: 'rgba(255,255,255,0.98)',
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.05)',
        shadowColor: '#000',
        shadowOpacity: 0.08,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 4 },
        elevation: 2,
    },
    promptText: {
        color: 'rgba(0,0,0,0.55)',
        fontSize: 14,
        fontWeight: '500',
    },
    featureSection: {
        marginTop: 16,
        marginHorizontal: -PAGE_PADDING,
    },
    featureHeroShell: {
        overflow: 'hidden',
    },
    featureHero: {
        width: '100%',
        justifyContent: 'flex-start',
        backgroundColor: '#f4f4f4',
    },
    featureHeroImage: {
        resizeMode: 'cover',
    },
    featureCopyWrap: {
        position: 'absolute',
        top: 28,
        left: 0,
        right: 0,
        alignItems: 'center',
        paddingHorizontal: 16,
        zIndex: 2,
    },
    featureTitle: {
        color: colors.black,
        fontSize: 28,
        lineHeight: 32,
        fontWeight: '800',
        textAlign: 'center',
    },
    featureSubtitle: {
        marginTop: 3,
        color: colors.primary,
        fontSize: 26,
        lineHeight: 30,
        fontWeight: '800',
        textAlign: 'center',
    },
    featureFadeTop: {
        ...StyleSheet.absoluteFillObject,
    },
    featureFadeBottom: {
        ...StyleSheet.absoluteFillObject,
    },
    storySection: {
        marginTop: 24,
    },
    storyHeaderRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    storyHeader: {
        color: colors.black,
        fontSize: 18,
        lineHeight: 22,
        fontWeight: '800',
    },
    storyHeaderAccent: {
        color: colors.primary,
    },
    storyCardShell: {
        borderRadius: CARD_RADIUS,
        overflow: 'hidden',
        backgroundColor: '#e3e3e3',
        shadowColor: '#000',
        shadowOpacity: 0.14,
        shadowRadius: 16,
        shadowOffset: { width: 0, height: 8 },
        elevation: 3,
    },
    storyCard: {
        width: '100%',
        height: 470,
        justifyContent: 'flex-end',
        backgroundColor: '#e3e3e3',
    },
    storyCardImage: {
        borderRadius: CARD_RADIUS,
        resizeMode: 'cover',
    },
    storyCardFade: {
        ...StyleSheet.absoluteFillObject,
    },
    storyPlayButton: {
        position: 'absolute',
        top: '41%',
        left: '50%',
        marginLeft: -27,
        width: 54,
        height: 54,
        borderRadius: 27,
        backgroundColor: 'rgba(255,255,255,0.95)',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOpacity: 0.14,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
        elevation: 3,
    },
    storyCaptionCard: {
        width: '58%',
        minHeight: 168,
        paddingHorizontal: 18,
        paddingTop: 18,
        paddingBottom: 16,
        borderTopRightRadius: 28,
        borderBottomLeftRadius: CARD_RADIUS,
        backgroundColor: colors.primary,
    },
    storyEyebrow: {
        color: 'rgba(255,255,255,0.85)',
        fontSize: 11,
        fontWeight: '800',
        letterSpacing: 0.6,
    },
    storyTitle: {
        marginTop: 10,
        color: colors.white,
        fontSize: 20,
        lineHeight: 24,
        fontWeight: '800',
    },
    storyExcerpt: {
        marginTop: 8,
        color: 'rgba(255,255,255,0.8)',
        fontSize: 13,
        lineHeight: 18,
        fontWeight: '500',
    },
    visionSection: {
        marginTop: 24,
        marginHorizontal: -PAGE_PADDING,
    },
    visionHeroShell: {
        overflow: 'hidden',
    },
    visionHero: {
        width: '100%',
        justifyContent: 'flex-start',
        backgroundColor: '#e9e9e9',
    },
    visionHeroImage: {
        resizeMode: 'cover',
    },
    visionFadeTop: {
        ...StyleSheet.absoluteFillObject,
    },
    visionFadeBottom: {
        ...StyleSheet.absoluteFillObject,
    },
    visionBottomFadeWrap: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        height: 400,
        borderTopLeftRadius: 100,
        borderTopRightRadius: 100,
        overflow: 'hidden',
        zIndex: 1,
    },
    visionBottomFadeFill: {
        ...StyleSheet.absoluteFillObject,
    },
    visionContentTop: {
        position: 'absolute',
        top: 22,
        left: 0,
        right: 0,
        alignItems: 'center',
        paddingHorizontal: 24,
        zIndex: 2,
    },
    visionContentBottom: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 20,
        alignItems: 'center',
        paddingHorizontal: 24,
        zIndex: 2,
    },
    visionTitle: {
        color: colors.primary,
        fontSize: 22,
        lineHeight: 26,
        fontWeight: '800',
        textAlign: 'center',
    },
    visionText: {
        marginTop: 8,
        color: colors.darkGray,
        fontSize: 18,
        lineHeight: 24,
        textAlign: 'center',
        maxWidth: 320,
    },
    categorySection: {
        marginTop: 28,
    },
    categoryHeaderRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        marginBottom: 14,
    },
    categoryHeaderTextWrap: {
        flex: 1,
        paddingRight: 12,
    },
    categorySectionTitle: {
        fontSize: 22,
        lineHeight: 26,
        fontWeight: '800',
    },
    categorySectionTitleAccent: {
        color: '#ff4a2c',
    },
    categorySectionTitleNormal: {
        color: colors.black,
    },
    categoryTabsRow: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 16,
        paddingRight: 28,
    },
    categoryTab: {
        paddingHorizontal: 18,
        paddingVertical: 10,
        borderRadius: 999,
        backgroundColor: 'transparent',
        marginRight: 10,
    },
    categoryTabActive: {
        backgroundColor: colors.primary,
    },
    categoryTabText: {
        fontSize: 12,
        fontWeight: '700',
    },
    categoryTabTextActive: {
        color: colors.white,
    },
    categoryTabTextInactive: {
        color: 'rgba(0,0,0,0.72)',
    },
    categoryStateText: {
        color: 'rgba(0,0,0,0.58)',
        fontSize: 13,
        lineHeight: 18,
        marginBottom: 12,
    },
    categoryCardsRow: {
        paddingVertical: 8,
        paddingLeft: 16,
        paddingRight: 18,
    },
    categoryCard: {
        marginRight: 18,
        marginVertical: 8,
        borderRadius: 28,
        overflow: 'hidden',
        backgroundColor: colors.white,
        shadowColor: '#000',
        shadowOpacity: 0.12,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
        elevation: 3,
    },
    categoryCardImage: {
        width: '100%',
        backgroundColor: '#e5e5e5',
    },
    categoryCardImageStyle: {
        resizeMode: 'cover',
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
    },
    categoryCardBody: {
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 14,
    },
    categoryCardTitle: {
        color: colors.black,
        fontSize: 16,
        lineHeight: 20,
        fontWeight: '800',
    },
    categoryCardExcerpt: {
        marginTop: 6,
        color: 'rgba(0,0,0,0.62)',
        fontSize: 12,
        lineHeight: 17,
    },
    categoryCardFooter: {
        marginTop: 10,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-end',
        gap: 2,
    },
    categoryCardLink: {
        color: colors.black,
        fontSize: 13,
        fontWeight: '700',
    },
    categoryActionButton: {
        marginTop: 22,
        height: 50,
        borderRadius: 999,
        backgroundColor: '#f03a25',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 6,
        shadowColor: '#f03a25',
        shadowOpacity: 0.28,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 5 },
        elevation: 2,
    },
    categoryActionButtonText: {
        color: colors.white,
        fontSize: 15,
        lineHeight: 18,
        fontWeight: '800',
    },
    sectionDivider: {
        marginTop: 24,
        marginBottom: 6,
        height: 1,
        backgroundColor: 'rgba(0,0,0,0.08)',
    },
    favouritesSection: {
        marginTop: 28,
    },
    favouritesHeaderLink: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 18,
    },
    favouritesTitle: {
        fontSize: 18,
        lineHeight: 22,
        fontWeight: '800',
    },
    favouritesTitleBase: {
        color: 'rgba(0,0,0,0.9)',
    },
    favouritesTitleAccent: {
        color: '#ff4a2c',
    },
    favouritesGrid: {
        gap: 12,
    },
    favouritesPage: {
        paddingRight: 12,
    },
    favouritesGridWide: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    favouriteItemWrap: {
        width: '100%',
    },
    favouriteItemWrapWide: {
        width: '49%',
    },
    favouriteCard: {
        minHeight: 92,
        paddingHorizontal: 14,
        paddingVertical: 16,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        backgroundColor: 'rgba(255,255,255,0.98)',
        borderRadius: CARD_RADIUS,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOpacity: 0.06,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 2 },
        elevation: 1,
    },
    favouriteLogoBox: {
        width: 64,
        height: 64,
        borderRadius: 16,
        backgroundColor: 'rgba(255,255,255,0.9)',
        alignItems: 'center',
        justifyContent: 'center',
        flex: 0,
    },
    favouriteLogo: {
        width: 56,
        height: 56,
    },
    favouriteLogoImage: {
        borderRadius: 12,
        resizeMode: 'cover',
        backgroundColor: 'rgba(0,0,0,0.05)',
    },
    favouriteInfo: {
        flex: 1,
    },
    favouriteTitle: {
        color: 'rgba(0,0,0,0.9)',
        fontSize: 14,
        lineHeight: 18,
        fontWeight: '800',
    },
    favouriteSubtitle: {
        marginTop: 4,
        color: 'rgba(0,0,0,0.55)',
        fontSize: 11,
        lineHeight: 14,
        fontWeight: '600',
    },
    megaSnapsSection: {
        marginTop: 24,
    },
    megaSnapsHeaderRow: {
        marginBottom: 14,
    },
    megaSnapsTitle: {
        fontSize: 18,
        lineHeight: 22,
        fontWeight: '800',
    },
    megaSnapsTitleAccent: {
        color: '#ff4a2c',
    },
    megaSnapsTitleBase: {
        color: 'rgba(0,0,0,0.9)',
    },
    megaSnapsCard: {
        overflow: 'hidden',
        borderRadius: 28,
        backgroundColor: '#ececec',
        shadowColor: '#000',
        shadowOpacity: 0.08,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
        elevation: 2,
    },
    megaSnapsImage: {
        width: '100%',
        aspectRatio: 1,
        backgroundColor: '#e5e5e5',
    },
    megaSnapsImageStyle: {
        resizeMode: 'cover',
        borderRadius: 28,
    },
    globalFooter: {
        marginTop: 24,
        marginHorizontal: -PAGE_PADDING,
        backgroundColor: '#ef3424',
        paddingHorizontal: PAGE_PADDING,
        paddingVertical: 18,
    },
    globalFooterInner: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: 16,
    },
    globalFooterBrandBlock: {
        flex: 1,
        minWidth: 0,
    },
    globalFooterBrandLogo: {
        width: 108,
        height: 28,
        marginBottom: 10,
    },
    globalFooterCopyright: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: 11,
        lineHeight: 14,
        fontWeight: '500',
    },
    globalFooterSocialBlock: {
        alignItems: 'flex-end',
    },
    globalFooterHeading: {
        color: colors.white,
        fontSize: 11,
        lineHeight: 14,
        fontWeight: '700',
        marginBottom: 10,
    },
    globalFooterSocials: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    globalFooterIconButton: {
        width: 24,
        height: 24,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
});