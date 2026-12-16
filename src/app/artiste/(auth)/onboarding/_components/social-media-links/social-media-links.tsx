'use client';
import { onboardingSocialLinkSchema } from '@/lib/schemas';
import { useFormik } from 'formik';
import React, { useMemo } from 'react';
import { FormField } from '../form-step/form-step.interface';
import FormStep from '../form-step/form-step';
import { Button } from '@/components/ui/button';
import { OnboardingSteps } from '@/lib/constants';
import { useMutation } from '@tanstack/react-query';
import { postSocialLinks } from '@/app/artiste/(auth)/misc/api/mutations/onboarding.mutation';
import { toast } from 'sonner';
import { handleClientError } from '@/lib/utils';
import { useAuthContext } from '@/contexts/AuthContext';
import { useStaticAppInfo } from '@/contexts/StaticAppInfoContext';
import DspProfilesField from '@/components/ui/dsp-profiles-field';

interface OnboardingSocialMedialProps {
	setCurrentStep: (a: OnboardingSteps) => void;
	email: string;
}
const OnboardingSocialMedia = ({ email, setCurrentStep }: OnboardingSocialMedialProps) => {
	const { checkAuthStatus, artist } = useAuthContext();
	const { formattedData, isLoading: isLoadingOptions } = useStaticAppInfo();

	const { mutateAsync, status } = useMutation({
		mutationFn: postSocialLinks,
		onSuccess: async result => {
			if (!result) {
				toast.error('Something went wrong. Try again');
				return;
			}
			if (result.error) {
				handleClientError(result.error);
				return;
			}
			await checkAuthStatus();
			setCurrentStep(OnboardingSteps.PREVIEW);
		}
	});

	React.useEffect(() => {
		const check = async () => {
			if (status == 'success') {
				toast.success('Social links updated successfully');
				await checkAuthStatus();
			}
		};
		check();
	}, [status, checkAuthStatus]);

	const formik = useFormik({
		validateOnChange: true,
		validationSchema: onboardingSocialLinkSchema,
		initialValues: {
			instagram: artist?.socialLinks?.instagram ?? '',
			twitter: artist?.socialLinks?.twitter ?? '',
			facebook: artist?.socialLinks?.facebook ?? '',
			soundCloud: artist?.socialLinks?.soundCloud ?? '',
			tiktok: artist?.socialLinks?.tiktok ?? '',
			website: artist?.socialLinks?.website ?? '',
			dspProfiles: artist?.dspProfiles ?? [],
			newOnDsps: artist?.newOnDsps ?? []
		},
		onSubmit: value => {
			mutateAsync({
				email,
				socialLinks: value
			});
		}
	});
	const fields = useMemo<FormField[]>(() => {
		return [
			{
				id: 'instagram',
				label: 'Instagram (required)',
				props: {
					placeholder: 'Instagram username or link',
					required: true
				}
			},

			{
				id: 'twitter',
				label: 'X (Formally Twitter)',
				props: {
					placeholder: 'Social Link'
				}
			},
			{
				id: 'facebook',
				label: 'Facebook',
				props: {
					placeholder: 'Social Link'
				}
			},
			{
				id: 'tiktok',
				label: 'TikTok',
				props: {
					placeholder: 'Social Link'
				}
			},
			{
				id: 'website',
				label: 'Website',
				props: {
					placeholder: 'Social Link'
				}
			}
		];
	}, []);
	return (
		<div>
			<FormStep formFields={fields} formik={formik} title="CONNECT SOCIAL MEDIA" description="Please use your real name and data. It will be used for security purposes to make sure you and only you have access to your account including withdrawals (if applicable).">
				<div className="flex flex-col gap-2 w-full mb-8">
					<h3 className="text-sm font-medium">Streaming profiles</h3>
					<p className="text-sm text-muted-foreground">Add the link to your Spotify and Apple Music artist pages so your releases go there instead of to a new page. If you&apos;re not on one yet, tick the box and we&apos;ll create the page.</p>
					<DspProfilesField value={formik.values.dspProfiles} onChange={next => formik.setFieldValue('dspProfiles', next)} newOnDsps={formik.values.newOnDsps} onNewOnDspsChange={(newOnDsps, dspProfiles) => formik.setValues({ ...formik.values, newOnDsps, dspProfiles })} options={formattedData?.StreamingPlatform || []} isLoadingOptions={isLoadingOptions} />
					{typeof formik.errors.dspProfiles === 'string' && <p className="text-sm text-destructive">{formik.errors.dspProfiles}</p>}
				</div>

				<div className="flex justify-between md:items-center gap-12 w-full md:flex-row flex-col">
					<Button size={'lg'} type="submit" className="max-w-[275px] h-[75px] " disabled={!formik.isValid || status === 'pending'}>
						Submit
					</Button>
				</div>
			</FormStep>
		</div>
	);
};

export default OnboardingSocialMedia;
